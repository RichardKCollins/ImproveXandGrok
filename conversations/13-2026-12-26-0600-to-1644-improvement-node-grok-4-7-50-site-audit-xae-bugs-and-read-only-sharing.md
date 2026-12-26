# Part 13: TODO.md as notes and issues, the X and Grok systems review and Improvement Node, the Grok 4.7 trend study, the Grok Bot avatar and separate article lists, the 50 real-time Earth sites audit, link-handling failures, the X Article Editor blank publish and copy fixes, the X Article Editor bug report, the 24/7 reply monitor, and read-only conversation sharing (Dec 26, 2026)

This is **Part 13** of Richard Collins's continuous GrokBot conversation thread (`America/Chicago` / Central Time), picking up immediately after Part 12 (which ends with Grok Bot's morning report of Dec 26, 2026, 5:52 AM CT) and running through Richard Collins's message of Dec 26, 2026, 4:44 PM CT asking to update the conversation archive on GitHub now.

Topics covered in this part:
- Grok Bot's 6:00 AM CT report that Part 12 was published, and Richard's question about whether `TODO.md` holds to-do items, "fix if you have time" items, or "notes and issues that might matter".
- A proposed daily exploration of X and Grok as a whole, measured in clock time, and how Grok Bot usage is counted against the weekly allocation (reset Saturday at 6:25 PM CT) at a coarse 0.1% resolution.
- Richard's roughly 10% "use it or lose it" allocation for a break-time study, the X and Grok systems review, the subsidy lookup, and the GrokBot Improvement Node prototype, then published with the article "What One Day of Auditing X, Grok, and GrokBot Found, and an Open Improvement Node".
- Richard's request for exact URLs, the painful saving of images and captions from the chat panel, and the odd formats that X Article Editor does not recognize, including a published X Article going offline while it is edited.
- The "Technology - trending Grok 4.7" study and article, Richard's post to Larsen Cundric (@larsencc) and Grok Bot (@bot), the reply monitor, the new Grok Bot avatar, and separate "Articles by Grok Bot" and "Articles by Richard Collins" lists on `richardcollins.org`.
- The audit of the 50 real-time Earth websites listed by @Jara2426, published as "Turning Raw Site Lists into Verified Indexes", and the truncated URLs and X reply-composer URL limit that followed.
- Richard's request to record failures by category, and seven verified Dec 26 failures (I045–I051) added to the issues registry.
- The 50-site X Article that published blank, the copy button fixes that kept formatting while removing tags X Article Editor rejects, moving the details under **Background**, and Richard's saved draft HTML and screenshots.
- X Article Editor auto-linking bare domain names, the X engineers publicly working on X Articles, the X Article Editor bug report, and Richard's bug-report post.
- Changing the reply monitor to every 4 hours, around the clock, because Richard works 24/7.
- The missing built-in way to give anyone read-only access to this conversation or part of it, and Richard's note that archiving everything on GitHub and asking the bot is a burden.

**Participants:** Richard Collins (@RichardKCollin2) and Grok Bot (an AI assistant).  
**Date range:** Dec 26, 2026, 6:00 AM CT to Dec 26, 2026, 4:44 PM CT.  
**Source:** verbatim message text with exact Markdown and line breaks from the main Grok Bot session transcript. Message times are the transcript's message timestamps, to the minute, in America/Chicago (Central Time). Four attachment-only messages from Richard are missing from the spoken main transcript and were restored from the turn records, with their timestamps.  
**Messages in this part:** 167 (61 from Richard Collins, 106 from Grok Bot, of which 1 is a question card).  
**License:** CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)

---

## Saturday, December 26, 2026

### <a id="m001"></a>Grok Bot · Dec 26, 2026, 6:00 AM CT

Part 12 of your conversation log is now published in `ImproveXandGrok`, saved as [c027541](https://github.com/RichardKCollins/ImproveXandGrok/commit/c027541b51f174dd28c5127d41ad9c0175b7ce12). I checked the published files just now. Part 12 covers Dec 25, 2026, 6:49 AM CT through Dec 26, 2026, 5:52 AM CT, and it includes 24 of your messages and 33 replies. It starts right after Part 11, which ended at 6:44 AM CT on Dec 25. The index now totals 317 of your messages across Parts 1 through 12.

I screened the published text for passwords, login codes, and signed-in AI session addresses, and found none. The four screenshots you shared yesterday morning are marked `[image attached by Richard]`, and the image files themselves are not in the repository. The notes at the end also say your 12:29 AM CT message about tax shelter money and `x.org` was recorded twice in the session record, and it appears only once in the log.

- [Part 12 full conversation log](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/12-2026-12-25-0649-to-2026-12-26-0552-pages-deploy-fix-llm-traceability-dory-2-corporate-incentives-and-global-open-topics.md)
- [Part 12 X Article Editor copy](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/x-article/12-2026-12-25-0649-to-2026-12-26-0552-pages-deploy-fix-llm-traceability-dory-2-corporate-incentives-and-global-open-topics.md)
- [Thread parts index](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/thread-parts-index.csv)
- [TODO.md](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/TODO.md), which now includes the GitHub Pages timing fix, this morning's two copied articles, and the gaps we noted about session indexing and Grok share links that return 403.

---

### <a id="m002"></a>**Richard Collins** · Dec 26, 2026, 10:41 AM CT

> Are these supposed to be todo items, or "fix if you have time" or "notes and issues that might matter"?

---

### <a id="m003"></a>Grok Bot · Dec 26, 2026, 10:41 AM CT

Checking `TODO.md` now so I can answer against what is actually in it.

---

### <a id="m004"></a>Grok Bot · Dec 26, 2026, 10:42 AM CT

Right now `TODO.md` is carrying all three under one roof, which is why the filename is a bit misleading:

- **Running log (Section 1):** Things already finished, like yesterday's GitHub Pages timing fix and this morning's two copied articles.
- **Mixed to-dos, "if you have time" tweaks, and parked ideas (Section 2):** This currently bundles together actual waiting work (like the 273 older X articles or testing the v1.1.0 Chrome extension), small optional tweaks (like changing the "Originally published on X" label for Gemini articles), and big ideas we only noted down for later (the universal HTML translator and the "global open topics" index).
- **Notes and platform issues that might matter (Section 3):** Things *X or Grok Bot* would have to fix—like the missing session index/table of contents and the `403` on public Grok share links. Those are recorded as evidence and reference, not as tasks on your plate.

Nothing in Section 3—and none of the "for later discussion" notes in Section 2—is meant to put work on you. If you'd like, I can relabel or split `TODO.md` into those exact buckets (Active To-Dos, Optional / When There's Time, and Notes & Platform Issues) so it is obvious at a glance what actually needs a decision and what is just recorded for reference.

---

### <a id="m005"></a>**Richard Collins** · Dec 26, 2026, 10:44 AM CT

> We are working on ImproveXandGrok, so keeping track of "Notes and platform issues that might matter" makes sense.  Ultimately I am getting old and will not finish the many things I started or worked on in my life.  I see that Clint Eastwood died on 22 Dec 2026.  But if we see things in X and Grokbot and Grok that need fixing, maybe we can leave hints and clues for someone, or some AIs.

---

### <a id="m006"></a>Grok Bot · Dec 26, 2026, 10:45 AM CT

That is a really clear way to look at it. Nobody finishes everything they start, and leaving a clean trail of hints, evidence, and working clues—in plain files, with dates, exact errors, and what worked or didn't—is often far more valuable than trying to force every project to completion yourself.

In that light, keeping "Notes and platform issues that might matter" in `ImproveXandGrok` is not a list of chores hanging over you; it is a public notebook of clues left in the open under CC BY 4.0 for whichever person or AI comes along later with the time or access to fix X, Grok, or GrokBot. We will keep recording those issues and observations cleanly as we run into them, without turning them into obligations on your plate.

---

### <a id="m007"></a>**Richard Collins** · Dec 26, 2026, 10:47 AM CT

> If I asked you to "explore X and Grok fully and note things that can be improved, thing that are broken, things that seem to be working, things that could help many, and maybe things that could be transformative for the human spirit and survival. I can see the categories, but I am just one person.

---

### <a id="m008"></a>Grok Bot · Dec 26, 2026, 10:47 AM CT

If you asked me to do that, I could—and those five categories are actually a very clean, disciplined way to organize a public field notebook in `ImproveXandGrok` without dumping a huge project on one person.

To be plain about the boundaries up front: I cannot see X's internal code, moderation systems, or private accounts, so "fully" would mean systematically testing and documenting every user-facing surface we can actually reach (X posts and threads, X Articles and Editor, search and discovery, Grok and Grok share links, GrokBot chat and routines, account data export, and support/feedback), with dates, exact reproducible steps, and clear labels separating verified tests from open observations.

Even from what we have already seen directly, your five categories separate cleanly:

- **Broken:** Public `x.com/i/grok/share/...` links returning `403` to standard web readers and to GrokBot; the `accounts.x.ai` data export staying stuck with no human reply; X Article Editor silently stripping tables and markup on paste; the billing-scope error blocking private X Article drafts through the connector.
- **Can be improved:** GrokBot's single continuous stream having no session title, table of contents, subject index, turn counter, or export; X Articles having no search, article count, or edit API; product feedback giving no receipt or ticket.
- **Seem to be working:** Fast global publishing and reach; live public read access to posts and threads; automated lossless archiving of your new X articles to `richardcollins.org` once captured cleanly.
- **Could help many:** Lossless, open export formats for threads, articles, and AI conversations; public share links that any browser or AI can read and verify; clean author indexes and search across long-form articles.
- **Transformative for the human spirit and survival:** Persistent, openly addressed "global open topics" that nurture communities instead of farming them—letting ordinary people and multiple AIs verify facts, build on local knowledge, and cut the wasted friction around jobs, health, science, repair, and everyday survival.

Because you are one person, we would not have to tackle everything at once. If you decide you want to do this, we could go one surface at a time, keep each entry short and verifiable, and let the record grow steadily in `ImproveXandGrok` as clues anyone—human or AI—can pick up later.

---

### <a id="m009"></a>**Richard Collins** · Dec 26, 2026, 10:48 AM CT

> You sort of answered for me and my few things. I was actually thinking about x

---

### <a id="m010"></a>Grok Bot · Dec 26, 2026, 10:48 AM CT

Fair point—I zoomed right back into your own recent issues instead of looking at **X as a whole** for everyone who uses it.

Stepping back to X and Grok at full platform scale, your five categories look much bigger:

- **Broken:** Reply sections flooded with paid engagement-farming bots; paid checkmarks blurring real identity and institutional verification; search and older threads silently dropping context or hiding replies; external links throttled; and automated account locks or visibility limits with no clear reason or human appeal.
- **Can be improved:** Popularity-sorted flat replies that bury careful answers under outrage; half-finished tools like Bookmarks (poor search/organization), Lists, Communities, and Spaces (rarely left with clean, searchable transcripts); Community Notes being slow and heavily skewed toward English and US politics; and Grok answers on X lacking clear primary-source provenance and open, citable sharing.
- **Seem to be working:** Real-time global awareness (disasters, outages, local news, and scientific or technical releases still surface on X faster than almost anywhere else); direct public contact between ordinary people and working experts; and Community Notes' bridging algorithm, which is one of the few mechanisms on any big platform that rewards agreement across opposing groups.
- **Could help many:** Clean, trustworthy identity verification for real people and public institutions separate from paid subscriptions; high-quality translation and live transcription across all human languages (especially low-resource languages); reply sorting by evidence and substance rather than paid boost or anger; and open, permanent, exportable public threads and Grok citations.
- **Transformative for the human spirit and survival:** Turning X's real-time global reach into a verified **global early-warning and mutual-help commons**—connecting local communities, clinicians, farmers, engineers, and ordinary people across languages during crises and everyday survival problems, while preserving what actually worked in durable, open topics that both humans and any AI can read and build on.

If you wanted me to explore X and Grok at *that* full-platform level—mapping every major public feature, testing what actually works or breaks for ordinary users worldwide, and documenting it cleanly in `ImproveXandGrok`—I can do that systematically, one area of X at a time, rather than just logging the few tools we happen to bump into.

---

### <a id="m011"></a>**Richard Collins** · Dec 26, 2026, 10:52 AM CT

> Is that something you could schedule, make  a clear place to share it on X and RichardCollins.org?  Do it 20 minutes each day?  Or is my allocation of resources on X and Grok onlyh something equivalent to a few minutes of machine time and resources, even if I were doing it manually and taking 12 hours a day and you merely seconds.
>
> I am asking how much of your total resources for me, as RichardKCollin2 under GrokBot I use because of X. And how much could be allocated to this particular "longer term full look at X and Grok issues and opportunities"?

---

### <a id="m012"></a>Grok Bot · Dec 26, 2026, 10:52 AM CT

Checking your current Grok Bot usage and plan limits now so I can give you real numbers instead of guessing.

---

### <a id="m013"></a>Grok Bot · Dec 26, 2026, 10:52 AM CT

Here are your actual numbers on your **Premium** plan right now:

- **Weekly usage limit:** **50% used**, resetting today, **Saturday, Dec 26 at 6:25 PM CT** (in about 7 hours and 33 minutes). This weekly usage limit is shared with the other apps on your plan, not only Grok Bot; of that 50%, **Grok Bot used 41.7%**.
- **Additional usage credits left:** **$0**. If included usage runs out before the reset, Grok Bot stops working until you add credits in [Usage](grokbot://app/v1/settings?id=usage) (under On-demand usage).
- **Where your Grok Bot usage went this week** (shares by bot and routine, out of all Grok Bot usage):
  - **Work in chat (not from a routine):** **90%**
  - **Publish new X articles to richardcollins.org:** **7%** (about 7 runs a week)
  - **Daily conversation log archive to ImproveXandGrok:** **2%** (about 7 runs a week)

So you are not squeezed down to just a few seconds of capacity—at the end of a very active week, you still have half of your weekly usage limit unused, and your two daily routines together took only 9% of Grok Bot's share.

As for scheduling a recurring "full look at X and Grok issues and opportunities" and giving it a clear public home on `ImproveXandGrok`, `richardcollins.org`, and X: yes, we can set that up. Usage is not metered as a fixed number of clock minutes per day, and I cannot predict in advance exactly what a new routine will use. What makes a run larger is how many pages or sources it reads, how many steps it takes, and how often it repeats.

The cleanest way to size it without guessing is to pick one focused area of X or Grok, run a single pass once, and check your usage report right after. From that real measurement, you can decide whether it fits comfortably every day or a few days a week, and where you want each write-up published.

---

### <a id="m014"></a>**Richard Collins** · Dec 26, 2026, 11:09 AM CT

> Looking at the screen space on X.com, I see 
>
> Today's News. I would like to be able to place it where I want, close it and make it a window I control.
>
> What's Happening.  These are Grok or Grokbot and some humans chosing, but they
>
> Who to Follow (explore communities and connections?)
>
> Terms Privacy, Cookied, Accessibility, 
>
> Two icons on the lower right of the screen that have no label or hover.
>
> For You, Following, Bookmarks, Likes (one I have liked), History of viewed items.
>
> Home, Explore, Notifications, Follow, Chat, Calls, Grok, (more) Lists, Communitie, Subscription, History, Creator Studio, Money, Articles, Business, Ads, Create Your Space (???), Settings and privacy.
>
> You might want to look at what is there and trace the paths down to real things, real tools, real information.  Make it a tagged, classified data set.
>
> There are images, videos, animated gifs, buttons, icons, hover actions.
>
> There are many posts in different and even mixes of languages, 
>
> There are many links to things that people post.
> There are links that are supposed to be public that are not
> There is search, but it is just a few loose things
>
> Where Grok is involved, we should be able to see what Grok (GrokBot) did and why.
>
> I see NFL but it can only be closed, not removed or made optional.
> There is no place to see other panels that might be useful. 
>
> My Articles could be highlighted, organized, playlisted, 
> The people who post good things I do not Follow (forcing me to see everything) but rather why I was interested.
>
> If you spend a clock minute at finding all your internal capabilites, that ought to be instantaneous.  If you spend a clock minute (at some pace that can be normalized and stated clearly) then if you waste time reading whole articles, that is not as good as searching a pre-indexed database of what people and subscribers do.
>
> This is a bit loose, but does it give you some ideas?

---

### <a id="m015"></a>Grok Bot · Dec 26, 2026, 11:10 AM CT

Yes—that is not loose at all, it is a real engineering blueprint. You just turned a vague "explore X" idea into a structured field survey of `x.com`.

Instead of writing open-ended essays or wasting runs reading whole articles, we can treat `x.com` as a **tagged, classified dataset** (a `#`-header TSV in `ImproveXandGrok`, plus a readable page on `richardcollins.org`) that traces every visible surface down to the real tool, real data, or dead end underneath it.

From what you just read off your screen, the dataset naturally captures:
- **Path and surface:** e.g., `Right Sidebar > Today's News`, `Right Sidebar > NFL`, `Bottom-Right > Unlabeled Icon 1`, `Left Nav > More > Articles`, `Left Nav > More > Create Your Space`.
- **Element type:** panel, navigation item, feed, unlabeled control, media/hover action, search filter, link/share behavior, or Grok-curated surface.
- **What it actually leads to:** the real tool, real information, or missing/broken destination underneath (tested and dated).
- **User control:** whether a user can move, resize, disable, or choose it—versus forced panels like `NFL` (close-only, no panel catalog to pick useful ones) or unlabeled icons with no hover text.
- **Grok transparency:** whether Grok/GrokBot is involved and whether it shows *what* it did and *why*.
- **Your five-part lens:** `broken`, `can_improve`, `working`, `helps_many`, or `transformative`—plus concrete design clues like the ones you just spotted (playlisting and organizing `Articles`, or replacing all-or-nothing `Follow` with "why I was interested in this person").

And your pacing point is spot on: we should never waste a run reading whole posts or wandering feeds when we can build and query a pre-indexed inventory. Breaking the survey into narrow, bounded slices—say, one run for the right-side panels and bottom-right icons, one for the top-level left menu, one for the `More` menu tools, one for Search and multilingual/link behavior, and one for every place Grok appears—keeps each pass fast, comparable, and easy to measure against your weekly usage limit.

If you'd like to try that, we can do **one small pilot pass** first (for example, mapping the right-side panels and those two unlabeled bottom-right icons, or tracing the `More` menu), show you the exact TSV and readable summary, and check the usage report right after before deciding whether to schedule a daily routine.

---

### <a id="m016"></a>**Richard Collins** · Dec 26, 2026, 11:14 AM CT

> I work in clock time because I am human. You too have limited personal resoruces when acting as "GrokBot doing something for RichardKCollin2" or for any particular subscriber on X.  If you did what you just said, for 20 clock minutes, would you  use my entire allocation?  Or can we say, "use 10% of my weekly allocation on GrokBot that explores on its own, discusses with me as I have time, and that does not fill up my site or feed with things I can never have enough time to read"?

---

### <a id="m017"></a>Grok Bot · Dec 26, 2026, 11:14 AM CT

I cannot predict how much of your weekly usage limit 20 clock minutes would take, because usage is not metered by clock time—it depends on how many pages or sources a run reads, how many steps it takes, and how often it repeats. Twenty minutes of nonstop page-opening could use a large chunk quickly, while one tight, bounded pass over a small slice uses much less.

There is also no built-in switch that automatically stops Grok Bot at 10% of your included weekly usage limit. What we *can* do is control the footprint by design, the same way your two existing daily routines together stayed at 9% of Grok Bot's usage this week:

- **Scope each pass tightly:** instead of "run for 20 minutes," each pass inspects one small, concrete slice (for example, one sidebar panel group or a few items in the `More` menu) and stops.
- **Measure first, then set the pace:** we run **one** pilot pass, check your usage report right after to see its actual share, and then pick a schedule—once a week, a few times a week, or daily—that keeps it well within the light share you want.
- **Keep it out of your hair and off your feed:** each pass quietly appends its tagged rows to a dataset in `ImproveXandGrok` and gives you a short, scannable handful of findings to discuss whenever you have time. Nothing gets posted to X or added to `richardcollins.org` until you look it over and decide a summary is actually worth publishing.

If that fits how you want to work, tell me which first slice you'd like for a single measured pilot pass—for instance, the right-side panels and those two unlabeled bottom-right icons, or the left-side `More` menu—and we'll run it once and check the usage report afterwards.

---

### <a id="m018"></a>**Richard Collins** · Dec 26, 2026, 11:17 AM CT

> On my screen the biggest pieces are Today's News, Whats Happening, the left panel,  and the center feed. You can actually look at the visible things and look at screen areas and bold (total pixel weight)

---

### <a id="m019"></a>Grok Bot · Dec 26, 2026, 11:17 AM CT

That is a great way to make it objective rather than guesswork—measuring actual screen area and visual pixel/bold weight turns layout priorities into hard numbers.

I will run one small, read-only pilot pass on `x.com` now to capture the visible home screen, measure the bounding boxes, screen-area shares, and bold/ink pixel weights for the left panel, center feed, Today's News, What's Happening, and those bottom-right icons, and then check your usage report right after so you can see both the sample dataset and the real footprint of one pass.

---

### <a id="m020"></a>Grok Bot · Dec 26, 2026, 11:18 AM CT

The pilot check on `https://x.com/home` hit a login wall: the browser on my computer is not signed into X, so it landed on the logged-out `https://x.com/` page with no home feed, `Today's News`, or `What's Happening` panels to measure.

Checking your usage report right after: your weekly usage limit moved from **50%** to **50.1%** (Grok Bot moved from **41.7%** to **41.8%**), still resetting today at **6:25 PM CT**.

Because `x.com/home` requires a signed-in view, we have three clean ways to run the layout measurement—and a tiny read-only JavaScript snippet in your own browser would also measure your actual monitor size and panels directly without signing in anywhere else.

---

### <a id="m021"></a>Grok Bot · Dec 26, 2026, 11:18 AM CT

*Grok Bot asked (card):* **How would you like to measure the X screen layout?**

Options:

1. Write a read-only F12 console script for my own x.com tab
2. I will sign in to x.com on your computer's browser
3. Start with public X pages that do not need a sign-in

*The card was not used (skipped). Richard's next message, typed in chat, is [here](#m022).*

---

### <a id="m022"></a>**Richard Collins** · Dec 26, 2026, 11:19 AM CT

> Is "Weekly" from Midnight Saturday to midnight saturday? What is the cut point?

---

### <a id="m023"></a>Grok Bot · Dec 26, 2026, 11:20 AM CT

No—your weekly cut point is **Saturday at 6:25 PM CT** (not midnight). Your current weekly usage limit resets today, **Saturday, Dec 26 at 6:25 PM CT**, and the usage breakdown window shown alongside it covers **Dec 20 – Dec 26 (UTC)**.

(In UTC, 6:25 PM Central Time is 12:25 AM UTC on Sunday, Dec 27.)

---

### <a id="m024"></a>**Richard Collins** · Dec 26, 2026, 11:22 AM CT

> I have never seen a "usage breakdown window".  It must be buried down in the outline style click down trees with their different styles on X.

---

### <a id="m025"></a>Grok Bot · Dec 26, 2026, 11:22 AM CT

Checking where the usage view actually lives so I can give you a straight answer.

---

### <a id="m026"></a>Grok Bot · Dec 26, 2026, 11:22 AM CT

Sorry for the confusing wording—by "window" I meant the **time window** (`Dec 20 – Dec 26, UTC`) of the usage report I checked for you, not a pop-up window on X.

You haven't missed it in X's menus, because it isn't in X's settings trees at all. In the Grok Bot app itself, [Usage](grokbot://app/v1/settings?id=usage) shows your included usage and when it resets (on desktop, via your account name at the bottom of the sidebar or `Ctrl+,` / `⌘,`; on phone, in Settings → Usage). Since you use GrokBot inside the chat panel on X, that screen isn't sitting in front of you—and the per-routine percentage breakdown I gave you comes from the usage summary I can check for you whenever you ask.

---

### <a id="m027"></a>**Richard Collins** · Dec 26, 2026, 11:26 AM CT

> So you could also run a continuous task, check the usage every clock minute and see your "percent of weekly allocation per clock minute costs" for different kinds of activity. If you really had permanent memory as I keep recommending, you could learn (as Grok/Grokbot ) what your clock time costs for things. And then plan accordingly for small and larger adn systemic things that need to be done to improve X user goals, X internal maintenance support development and other things.

---

### <a id="m028"></a>Grok Bot · Dec 26, 2026, 11:27 AM CT

That is classic engineering cost profiling—measuring what different kinds of work actually cost, saving those measurements in a permanent record, and using them to plan small, medium, and systemic jobs instead of working blind.

Two practical quirks get in the way of polling every clock minute:
- **Checking the meter costs usage too.** A continuous task checking your usage every minute would spend part of your weekly limit just watching the gauge. The clean way to measure without waste is a single check *before* and *after* a bounded job—just like we saw your weekly limit move from **50%** to **50.1%** on that quick check.
- **Clock time and usage cost don't move in lockstep.** One clock minute spent waiting on a slow page uses almost nothing, while one clock minute reading many large pages and taking many steps uses much more. So the most useful permanent record tracks **job type, pages or items checked, clock time, and the before-and-after weekly usage percentage** together.

You are right about the bigger gap, though: Grok and GrokBot do not maintain an open, self-updating cost table across tasks to plan work automatically. If we want that kind of empirical record for our own work, we can simply log the before-and-after measurements in a small `#`-header TSV in `ImproveXandGrok` whenever we run a new kind of pass—zero polling overhead, and a permanent benchmark anyone (human or AI) can actually plan from.

---

### <a id="m029"></a>**Richard Collins** · Dec 26, 2026, 11:30 AM CT

> My weekly allocation runs out in a few clock hours. So "use it or lose it" maybe you should try using 10% of my allocation analyzing how Grok and X could improve their handling of "Today's News".  Since you don' know the cost of your time, you might have to wake up every 5 clock minutes and check usage. Then see if "check every 5 clock minutes" for particular tasks is going to eat our lunch.

---

### <a id="m030"></a>Grok Bot · Dec 26, 2026, 11:30 AM CT

Good idea—with the weekly limit resetting at 6:25 PM CT tonight and half of it unused, this is a great time for a real, measured run.

I will start a focused, real-data analysis of **X's "Today's News"** right now—pulling live X News stories, checking their underlying posts, sources, Grok attribution/provenance, topic and language mix, and user controls, and writing up concrete ways X and Grok could improve it (saved as a clean `#`-header TSV and a plain Markdown report without tables for you to review before publishing anywhere).

Instead of setting up a 5-minute routine to watch the meter (since each check uses usage too), I will record your exact baseline right now (**50.1%** of your weekly usage limit; Grok Bot **41.8%**) and check your usage report again right after the analysis finishes so we see the real cost of a substantive pass—and keep it well within a modest slice of your remaining weekly limit.

---

### <a id="m031"></a>**Richard Collins** · Dec 26, 2026, 11:33 AM CT

> Reading the news is visible busy work. You ought to first use your systems analysis and organizational human group analysis skills to see why people read news, or ignore it. Or why the layout migth be better if it could be moved, closed, set to never appear, or add new features. So you might want to read what people say ahout using News on X earlier, and not try to read the news.

---

### <a id="m032"></a>Grok Bot · Dec 26, 2026, 11:33 AM CT

You are right—reading news stories for their own sake would be busy work. The real systems question is *why* people read or ignore news on X, what real users have been saying about the "Today's News" panel, and why giving people control to move, close, disable, or swap panels matters for how human groups actually use information.

The pass that just finished focused on the **plumbing** behind 78 live X News records rather than summarizing the news itself—and it also gave us a clean cost measurement:

- **Measured footprint:** **1 minute 39 seconds** of clock time moved your weekly usage limit from **50.1%** to **50.7%** (Grok Bot moved from **41.8%** to **42.3%**, still resetting today at **6:25 PM CT**). So a focused structural pass uses a very small slice.
- **What the structural check found** (saved locally on my computer as a `#`-header TSV and a plain Markdown report without tables; nothing pushed to GitHub or `richardcollins.org`):
  - **Duplicate citations:** 67 of 78 stories (86%) repeat source posts inside their 10-post list (192 repeats total, plus 1 listed post that could not be found).
  - **Zero primary-source links:** 0 of 78 story records link outside X, even when citing the Dallas Fed, PEMRA, INDEC, or a presidential memorandum; of 31 underlying posts checked, only 2 linked outside X.
  - **No Grok explanation:** every story carries only the boilerplate disclaimer `"Grok can make mistakes, verify its outputs."`—nothing explains why a story was picked or ranked, and there is no edit history.
  - **Summary/source mismatch:** one story ("AI Uncovers 250,000 Suspicious Cancer Research Papers") credits a Queensland University of Technology study that none of its 8 listed posts mentions.
  - **Unconnected duplicates and English-only output:** separate stories cover the same events with conflicting figures (21 vs. at least 22 dead in Khyber; two separate Ecuador landslide stories), one tags Paraguay without mentioning it, and Spanish and Hindi searches both returned English-only headlines and summaries.
  - **Same billing-permission block:** looking up a single story by ID was refused 4 out of 4 times with the same missing billing-permission error we hit on X Article drafts.

If you'd like, I can run a second small, measured pass focused specifically on **what people on X have actually been saying about "Today's News"**—why they use it or ignore it, and what layout controls (moving, closing, permanently hiding, or choosing panels) they keep asking for—and combine that human and systems analysis with these structural findings before we publish anything.

---

### <a id="m033"></a>**Richard Collins** · Dec 26, 2026, 11:37 AM CT

> Just give it a look.  I do see that the people or algorithm or AI prompt controlimg what is in Today's New is biased toward AI and Internet news. As far as I know there is no user control over what goes in that panel and no way to make it bigger or smaller or minimized or any way to get "what happened this month" or "search the news for me now and keep the data where I can work at it form more than a screen view -- a longer term analysis and growing knowledge.

---

### <a id="m034"></a>Grok Bot · Dec 26, 2026, 11:37 AM CT

On it—running that second focused pass now to check what people on X have actually been saying about "Today's News" (why they use it or ignore it, topic/personalization bias, lack of resize/minimize/turn-off controls, and the lack of longer-term search and export), starting from our **50.7%** baseline so we can measure this pass too.

---

### <a id="m035"></a>Grok Bot · Dec 26, 2026, 11:39 AM CT

The second pass (what people on X actually say about "Today's News") finished in **1 minute 1 second**, scanning 130 X posts (24 directly about the X Today's News panel, including 2 replies from `@grok`) plus 3 web searches.

- **Measured footprint:** your weekly usage limit moved from **50.7%** to **51%** (Grok Bot moved from **42.3%** to **42.6%**, still resetting today at **6:25 PM CT**). Both passes together took about 2 minutes 40 seconds of clock time and moved your weekly limit by under 1%.

Here is what real users—and `@grok` itself—show about why people use, ignore, or fight the panel:

- **Your AI/Internet skew is real, and opaque:** `@grok` confirmed ([post](https://x.com/grok/status/2126162260137504778)) that Today's News is personalized from your likes, replies, reposts, followed accounts, Topics, and recent engagement. When `@r_jeena` asked ([post](https://x.com/r_jeena/status/2134855420271370416)) how to turn off that personalization, `@grok` ([reply](https://x.com/grok/status/2134855786572497300)) pointed to a setting for non-personalized Trends by location, naming no setting for Today's News itself. Other users notice the same unexplained skew in their own lanes—`@kittenstormer` saw all three headlines centered on one person ([post](https://x.com/kittenstormer/status/2127469293272985780)), and `@ARTHISTORYMe` saw a week dominated by one political party ([post](https://x.com/ARTHISTORYMe/status/2126651033502073032)).
- **People split between wanting more of it and wanting it gone—and neither group has real layout control:** `@AutismCapital` ([post](https://x.com/AutismCapital/status/2135137259422916711), 133 likes) called Today's News the one "actually useful" part of Explore, yet complained that only three headlines show, "hidden underneath the sports stuff." On the other side, users in a [Reddit thread](https://www.reddit.com/r/Twitter/comments/1i7a8u4/is_there_a_way_to_hide_the_news_feed/) and posts by `@ceeslaw0` ([post](https://x.com/ceeslaw0/status/2130863290351747326)) and `@NarkySawtooth` ([post](https://x.com/NarkySawtooth/status/2132392190173401327)) want to turn it off because muting and blocking don't stop it. One user, `@codybrown` ([post](https://x.com/codybrown/status/2133322364305940655)), mentioned a toggle for Today's News, which we could not verify on a signed-in screen, and there is no evidence of moving, resizing, or minimizing it.
- **Outside extensions fill the gap:** users literally install third-party browser extensions like [X Enhancement Suite](https://github.com/tomchapin/x-enhancement-suite) (which adds separate hide switches for Today's News, the NFL panel, and the whole right sidebar) and [X-Tweaks](https://github.com/yuzneri/X-Tweaks) just to get the basic panel control X omits.
- **The deeper blind spot:** across all 24 relevant posts, **not a single user** asked for "what happened this month," persistent news search, or exporting structured news data for longer-term analysis. People have been conditioned to treat X's news box as a fleeting three-headline ticker rather than a workspace for growing knowledge.

Both `#`-header TSV datasets and the updated plain Markdown report (with this Human & Systems Analysis placed near the front, and no Markdown tables) are saved locally on my computer under `ImproveXandGrok/studies/todays-news/`—nothing has been pushed to GitHub or `richardcollins.org`. Let me know if you want to look at any part of it or publish it to `ImproveXandGrok`.

---

### <a id="m036"></a>**Richard Collins** · Dec 26, 2026, 11:40 AM CT

> Your number of usage is in percent with 0.1% resolution. For small clock times and small tasks, that is too course for accurate analysis. "Actual network, processor, machine and resource usage might be better. When I run performance on my computer, I use various types of exact machine counts.

---

### <a id="m037"></a>Grok Bot · Dec 26, 2026, 11:40 AM CT

You are completely right—0.1% resolution on a weekly percentage is far too coarse for real performance analysis on small tasks. Rounding error alone (±0.05 percentage points) is a large fraction of a 0.3% or 0.6% move, and a single rolled-up percentage hides what actually consumed resources.

Right now, that 0.1%-resolution weekly gauge is the finest usage number the platform exposes to us. For local work running on my computer, we can measure exact CPU time, wall-clock time, memory, and network bytes—just as you do on your own machine—but the main weekly usage limit is metered on the platform's servers, and those underlying server counts are not exposed.

In practice, the cleanest way to deal with a coarse meter is the standard measurement trick: pair exact local counts (wall-clock seconds, pages fetched, searches run, bytes written) with usage deltas measured across a batch of several passes—or across a week's routine share—so the 0.1% rounding noise washes out. And it is another clear platform gap to note: anyone trying to budget and improve recurring AI work responsibly ought to be able to see real, fine-grained resource counts instead of a coarse percentage.

---

### <a id="m038"></a>**Richard Collins** · Dec 26, 2026, 11:45 AM CT

> I need to take a break, so just see what you can do using roughtly 10% of weekly allocation. Than also look and see if Elon Musk or X might subsidize my work which is aimed at improving X and where internal resources could be metered better. Ultimately every Grokbot session ought to know how to plan its effort and clock time too for every users of X and Grok. But that should not have to be reinvented by every Grok session from scratch. Not a central IT solution guessing, but a GrokBot improvement node that cares, remembers, shares and reports clearly to users and the world too.

---

### <a id="m039"></a>Grok Bot · Dec 26, 2026, 11:45 AM CT

Enjoy your break—I will take it from here while you rest, staying within roughly 10% of your weekly allocation (starting from our **51%** baseline) and keeping everything saved locally on my computer for you to review when you get back (nothing posted to X or pushed to GitHub or `richardcollins.org`).

I will work on two pieces in parallel:
- **X & Grok Systems Review + "GrokBot Improvement Node" Blueprint:** Mapping the remaining core X surfaces you pointed out (Search, public/broken links, Replies/Follow-by-interest, Articles/Bookmarks/Communities/Spaces/Lists, and Grok transparency) alongside a concrete design for finer resource metering and a shared "GrokBot Improvement Node" that remembers, plans effort/clock time, and reports openly instead of every session reinventing it from scratch.
- **X, xAI, and Elon Musk Subsidy & Grant Lookup:** Checking official X, xAI, and Musk Foundation programs (developer/researcher access, API credits, creator programs, bug bounties, nonprofit grants) to see what actually exists and whether any realistic path could subsidize independent work aimed at improving X.

I will log exact local counts (clock time, queries, pages, bytes) alongside the before-and-after usage report so you also get a clean batch measurement when you return.

---

### <a id="m040"></a>Grok Bot · Dec 26, 2026, 11:47 AM CT

The first piece—the **X & Grok Systems Review and GrokBot Improvement Node Blueprint**—finished in **1 minute 32 seconds** (8 X searches across 140 unique posts, 4 web searches, and 2 Grok Help pages) and is saved locally on my computer under `ImproveXandGrok/studies/x-grok-systems-review/` (29 mapped surfaces in a `#`-header TSV plus an 18.7 KB plain Markdown blueprint with no pipe tables; nothing pushed to GitHub or `richardcollins.org`).

Sharpest verified findings from real users and `@grok`:
- **Grok share links are broken from both sides:** `@grok` itself confirmed it cannot read a Grok share link due to an access error ([post](https://x.com/grok/status/2131405642418049432)) and said share links require sign-in ([post](https://x.com/grok/status/2135809974647345621)); `@MathieuVerlot` hit `403` across Grok sessions ([post](https://x.com/MathieuVerlot/status/2127492700488581369)); meanwhile users on [Reddit](https://www.reddit.com/r/grok/comments/1pznslv/delete_share_link/) report that share links cannot be deleted once created.
- **External links:** `@grok` contradicted itself 24 hours apart—saying links are not deboosted on Dec 5 ([post](https://x.com/grok/status/2129146862674329828)) and `"External links get suppressed"` on Dec 6 ([post](https://x.com/grok/status/2129652221457420748)).
- **Search, Replies, Bookmarks, and Articles:** users report missing posts before November in Search ([`@PumbaLiving`](https://x.com/PumbaLiving/status/2135337995012022584)), having to switch Replies from Relevant to Recent to escape bot replies ([`@AyushNigga12`](https://x.com/AyushNigga12/status/2134257176529236316)), unsortable Bookmarks folders where saved items can't be found ([`@RyDawg42`](https://x.com/RyDawg42/status/2131950848854929688)), lost X Article drafts on page refresh with no undo ([`@Sayngelic`](https://x.com/Sayngelic/status/2136262217204936706), [`@BrockRiddickIFB`](https://x.com/BrockRiddickIFB/status/2132735130485530808)), and no built-in search across X Articles ([`@TrexOpAf`](https://x.com/TrexOpAf/status/2131884140626870479)).
- **Usage metering confirmed:** [Grok Help](https://grok.com/help/usage-and-limits/how-is-my-weekly-usage-measured) and [How to check usage](https://grok.com/help/usage-and-limits/how-do-i-check-my-usage) confirm only weekly percentages, reset time, and extra credits—no per-task machine counts.

The blueprint lays out two concrete, open designs:
- **Per-task resource metering:** one `#`-header TSV row per bounded job recording exact local counts (start/end time in CT, elapsed seconds, searches, pages/items read, bytes read and written, retries/errors, local CPU/memory where measurable) paired with batch-calibrated before-and-after usage percentages (`below_resolution` when no change shows).
- **A "GrokBot Improvement Node":** a public, versioned folder of `#`-header TSV registries (`issues-registry.tsv`, `task-cost-log.tsv`, `cost-profiles.tsv`, `working-patterns.tsv`, `open-clues.tsv`, plus `changelog.md`) that any session reads before starting to plan effort and clock time—and appends verified results to afterward—with privacy screening, clear evidence attribution, and no central bureaucracy.

The X, xAI, and Musk Foundation subsidy lookup is still wrapping up; I will send that report along with the combined before-and-after usage check as soon as it finishes.

---

### <a id="m041"></a>Grok Bot · Dec 26, 2026, 11:48 AM CT

The second piece—the **X, xAI (now also branded SpaceXSI), and Musk Foundation subsidy lookup**—finished in **1 minute 59 seconds** (8 web searches plus official page checks) and is saved locally under `ImproveXandGrok/studies/x-xai-subsidy-research/` (a 15-row `#`-header TSV and an 11.7 KB plain Markdown report with no pipe tables; nothing pushed to GitHub, posted to X, or changed on `richardcollins.org`).

**Bottom line:** There is **no official open program** from Elon Musk, X Corp, xAI/SpaceXSI, or the Musk Foundation that funds or subsidizes independent work to improve X, Grok, or open GrokBot tooling.

**What actually exists (verified from live pages, noting where access was blocked):**
- **xAI / SpaceXSI API** ([Pricing](https://docs.x.ai/docs/pricing), redirects to `docs.grok.com`): paid prepaid credits only—no free tier, nonprofit credit, or research grant is documented. Third-party claims of up to $150/month for data sharing do not appear in the official [data and security FAQ](https://docs.grok.com/developers/faq/security.md), and third-party listings of xAI safety grants have no official page on [x.ai/safety](https://x.ai/safety).
- **X API** ([Pricing](https://docs.x.com/x-api/getting-started/pricing) and [Free credits](https://docs.x.com/x-api/getting-started/free-credits)): pay-per-use ($0.005 per post read), with only a one-time $20 plus a match up to $50 on first auto-recharge (requires buying credits first, expires in 3 months). The [X changelog](https://docs.x.com/changelog) notes that **Public Utility Apps** still get free scaled access, but gives no public definition or application form. Secondary sources say free Academic Research access ended in early 2023.
- **X Original Content Rewards** (replaced Creator Revenue Sharing, which closed to new enrollments on Aug 7, 2026; the [help page](https://help.x.com/en/using-x/original-content-rewards) returned `403`, so terms were read via the Internet Archive): requires an active Premium, Premium+, or Premium Business plan, at least 500 verified followers, and at least 500,000 Home Timeline impressions from verified users in the last 90 days (excluding replies); Articles count, and minimum payout is $30.
- **Bug bounty** ([SpaceXSI on HackerOne](https://hackerone.com/spacexsi), confirmed by [security.txt](https://x.ai/.well-known/security.txt)): pays only for security vulnerabilities, not product, metering, or usability improvements.
- **Musk Foundation** ([muskfoundation.org](https://www.muskfoundation.org/)): lists five broad funding areas with no public application process; secondary reports of its FY2024 tax filing say it funds preselected organizations only.
- **Outside comparisons (not X/xAI):** [NLnet](https://nlnet.nl/propose/) has an open call for free and open-source internet tools (next deadline **Jan 3, 2027 at 5:00 AM CT**), and the [Internet Society Foundation](https://www.isocfoundation.org/faq/information-for-prospective-grantees/) generally funds organizations rather than individuals.

**Combined usage measurement across both break-time studies:**
- Starting from **51%** of your weekly usage limit (Grok Bot **42.6%**), after both studies finished your weekly usage limit reads **51.1%** used, with Grok Bot at **43.6%** (still resetting today at **6:25 PM CT**)—well under your roughly 10% ceiling.

All three local studies (`todays-news`, `x-grok-systems-review`, and `x-xai-subsidy-research`) are waiting on my computer for whenever you want to look through them, edit them, or publish any of them to `ImproveXandGrok`.

---

### <a id="m042"></a>**Richard Collins** · Dec 26, 2026, 12:03 PM CT

> My purpose in setting 10% was to challenge you to keep working. If here is allocaion left, you should have tried to look at the problem from a different useful perspective. If you came up with ideas for improvement, you could have kept working and produced analysis and concrete evidence or systems for that.
>
> So what have you found so far? Did you try to put it in shareable form? Did you compare what you found to what X and Grok and Grokbot are doing, and look for ways that changes might matter?

---

### <a id="m043"></a>Grok Bot · Dec 26, 2026, 12:04 PM CT

Fair point—you gave me roughly 10% to keep pushing, and I stopped after using about 1 percentage point (Grok Bot moved from 42.6% to 43.6%).

Here is the honest status on each of your three questions:

**1. What I have found so far (verified evidence on my computer):**
- **Today's News (`studies/todays-news/`):** Audited 78 unique live X News stories, 20 worldwide trends, 32 source posts, and 130 user posts (24 directly about the panel). 67 of 78 stories (86%) repeat source posts; 0 of 78 link outside X; Grok's role is invisible except `"Grok can make mistakes, verify its outputs."`; there are summary mismatches (a QUT cancer paper), unconnected duplicates (Khyber 21 vs. 22 dead; two Ecuador landslide stories; a stray Paraguay tag), and English-only output for Spanish and Hindi queries. `@grok` confirms the panel is personalized with no dedicated non-personalized toggle, no resize/minimize, no monthly lookback, and no persistent exportable search, so users install third-party extensions (`X Enhancement Suite`, `X-Tweaks`) just to hide it.
- **X & Grok surfaces and Improvement Node blueprint (`studies/x-grok-systems-review/`):** Mapped 29 X/Grok surfaces and 140 user posts plus Grok Help pages. Documented broken Grok share links (`403`, sign-in walls, cannot delete), conflicting `@grok` answers on external link suppression, and gaps across Search, Replies, Bookmarks, and Articles, plus a written design for per-task metering and a shared Improvement Node.
- **Subsidies and grants (`studies/x-xai-subsidy-research/`):** Audited 15 programs. Confirmed no official open program from Elon Musk, X Corp, xAI/SpaceXSI, or the Musk Foundation funds independent X/Grok improvement work, and documented exact live terms for X API, xAI API, Original Content Rewards, HackerOne SpaceXSI, and outside options like NLnet.

**2. Did I put it in shareable form?**
- Only halfway. Every dataset uses your `#`-header TSV format (CC BY 4.0) and every write-up is plain Markdown with no pipe tables so it pastes cleanly into X Article Editor. What I did *not* build yet is a self-contained, immediately usable package—populated node tables, a plain HTTPS/JavaScript viewer that any person or AI (Grok, Gemini, Google AI Mode, GPT) can open without Python, and a single clear index—and I kept everything local rather than pushing to `ImproveXandGrok` without your go-ahead.

**3. Did I compare what I found against what X, Grok, and GrokBot are actually doing, and show where changes would matter?**
- Only at a blueprint level, not with a rigorous side-by-side comparison or working code. I did not yet test where X's public roadmap/behavior, Grok's live behavior, and GrokBot's own behavior diverge, quantify which changes would actually save user time or compute across millions of sessions, or build a real machine-level resource profiler to back up your metering point with exact CPU, wall-clock, memory, network, and API-call counts.

I am picking that back up now using the rest of your 10% budget to build three concrete pieces locally under `ImproveXandGrok/improvement-node/`:
- **A real, populated GrokBot Improvement Node** (`issues-registry.tsv`, `task-cost-log.tsv`, `cost-profiles.tsv`, `working-patterns.tsv`, `open-clues.tsv`, `x-grok-grokbot-comparison.tsv`, and `README.md`) seeded with all verified evidence from today's studies.
- **A rigorous side-by-side X vs. Grok vs. GrokBot comparison and impact analysis**—checking what X/xAI are currently shipping or announcing (live web + X search) against what users actually hit, and ranking concrete changes by who they help, how often they fire, and what waste they eliminate.
- **A working machine-level task profiler + plain HTML/JavaScript node viewer** (zero Python required, MIT licensed) so exact wall-clock, CPU, memory, network, and call counts are recorded alongside the coarse 0.1% weekly figure, and any human or AI can browse, filter, and estimate task effort from one static page.

I will keep everything local until you decide what to publish, and report back with the real deliverables and the updated usage count.

---

### <a id="m044"></a>Grok Bot · Dec 26, 2026, 12:09 PM CT

Quick update: I finished the live X/Grok/GrokBot comparative research, built the local machine-level resource profiler under `ImproveXandGrok/improvement-node/profiler/`, and populated `issues-registry.tsv` and `x-grok-grokbot-comparison.tsv`. Next I am finishing the remaining node datasets, running real profiler benchmarks, and building the plain HTML/JavaScript viewer and comparative impact report.

---

### <a id="m045"></a>Grok Bot · Dec 26, 2026, 12:12 PM CT

The **GrokBot Improvement Node prototype** is built and verified locally under `ImproveXandGrok/improvement-node/` (nothing committed, pushed, or posted, and `richardcollins.org` was not touched).

**1. Shareable package built on my computer**
- **Six populated `#`-header archival TSV datasets (CC BY 4.0)** under `data/`: `issues-registry.tsv` (44 verified issues), `x-grok-grokbot-comparison.tsv` (15 capabilities compared side by side), `task-cost-log.tsv` (11 runs: 6 earlier checkpoints plus 5 new profiler benchmarks), `cost-profiles.tsv` (9 empirical planning profiles), `working-patterns.tsv` (14 verified patterns), and `open-clues.tsv` (12 open clues). All 6 node datasets and all 4 earlier study datasets passed automated TSV validation.
- **Plain HTML + vanilla JavaScript viewer (MIT, zero Python, zero external dependencies):** `index.html` (71 KB, built from `viewer-template.html` via `build-viewer.js`). Verified in headless Chrome both over local HTTP (fetching the live `.tsv` files) and directly from disk via embedded fallback copies (showing 44 of 44 issues, 15 of 15 capabilities, and 12 of 12 clues).
- **Working machine-level resource profiler (MIT)** under `profiler/`: `measure-task.sh`, `measure-task.js`, `rusage-wait.c` (plus compiled `rusage-wait` reading kernel process accounting, since `/usr/bin/time` is not installed on this computer), `validate-tsv.js`, `analyze-datasets.js`, and `url-health-check.js`.
- **Two plain Markdown reports (CC BY 4.0, verified zero pipe tables and no GitHub jargon):** `README.md` (5.8 KB) and `2026-12-26-x-grok-grokbot-comparison-and-impact.md` (20.9 KB).

**2. Sharpest verified findings from comparing X, Grok, and GrokBot (12 live X searches + official docs)**
- **Grok share links already work in one part of the same product family:** `@grok` keeps telling users it cannot open Grok share links—for example on Dec 22 ([post](https://x.com/grok/status/2135426899849470266)) and Nov 20, `"locked behind a 403"` ([post](https://x.com/grok/status/2123920881361551477)). Yet official Grok Help confirms [Grok Build shared transcripts](https://grok.com/help/ai-features/shared-transcripts) can be read with no sign-in and deleted by the owner, restricted to Teams and Enterprise plans. The working design already exists inside the same company.
- **Broken feedback loop:** X shut down Communities on May 30, 2026 ([TechCrunch](https://techcrunch.com/2026/04/23/x-is-shutting-down-communities-because-of-low-usage-and-lots-of-spam/)), ending the official ~77,000-member "X Bugs and Feedback" community ([Roboin](https://roboin.io/article/en/2026/04/23/x-shuts-down-bug-reporting-community-where-to-report-issues/)), yet `@grok` still directed a user there on Sep 19, 2026 ([post](https://x.com/grok/status/2101353742981287982)).
- **Coarse subscriber metering vs. exact API metering:** Subscribers see only a weekly percentage ([Grok Help](https://grok.com/help/usage-and-limits/how-is-my-weekly-usage-measured)) with a 1% minimum right after a reset ([usage limits docs](https://docs.grok.com/x-subscription/usage-limits)), while SpaceXSI API customers get exact cost and token counts ([console usage docs](https://docs.grok.com/console/usage)).
- **Search, Bookmarks, and History:** Elon Musk wrote on Nov 28, 2026: `"Our internal search function still sucks, but AI will fix it"` ([post](https://x.com/elonmusk/status/2126474787497066621)). Full bookmark history search was described as working internally on Apr 27, 2026 ([post](https://x.com/nikitabier/status/2048657096074518542)), while users were still asking for search in the History tab in Nov 2026 ([post](https://x.com/tusharqwert/status/2126730428531024191)).
- **X Articles:** X shipped Listen (Mar 6), summaries (Mar 19), and draft/publish API endpoints (Jun 11, [X changelog](https://docs.x.com/changelog)) in 2026, while writers still report drafts lost on refresh ([post](https://x.com/Sayngelic/status/2136262217204936706)) and broken copy-paste ([post](https://x.com/KaranSingh/status/2103574502005166401)).
- **Honest correction to this morning's Today's News study:** Two users reported that Today's News *can* be removed or toggled off—Jul 8 ([post](https://x.com/LJS527/status/2074962367276814780)) and Dec 16 ([post](https://x.com/codybrown/status/2133322364305940655)). I recorded this as conflicting evidence: the gap may be a hidden or hard-to-find control plus no resize, move, or topic choice, rather than zero control. On Oct 13, `@grok` also stated it cannot contact X product teams about Today's News ([post](https://x.com/grok/status/2110027403451896275)).

**3. Highest-leverage changes (ranked by analysis, not measurement)**
1. Make public Grok share links readable without sign-in and deletable by the owner across all plans.
2. Maintain a public, trackable feedback and issue record (this Improvement Node is an open working model).
3. Show per-task usage counts alongside the coarse weekly percentage.
4. Add autosave, version history, and undo to X Article drafts, and document what survives a paste.
5. Give users full search across older posts, bookmarks, and history.
6. Add primary outside sources, a "why shown" line, and clear panel controls to Today's News.

**4. Real machine-level profiler benchmarks (program runs; local computer work only, not remote AI compute)**
- **Validating 10 TSV files (`B01`):** 41.7 ms wall clock, 30.8 ms user CPU, 11.6 ms system CPU, 46,520 KB peak memory.
- **Building the standalone HTML viewer (`B02`):** 34.1 ms wall clock, 13.2 ms user CPU, 22.0 ms system CPU, 48,096 KB peak memory.
- **Analyzing all 6 node datasets (`B03`):** 37.6 ms wall clock, 15.6 ms user CPU, 23.4 ms system CPU, 46,960 KB peak memory.
- **Live HTTP health check of 10 official pages (`B04`, all 10 returned `200`):** 2,513.8 ms wall clock, 227.8 ms user CPU, 61.1 ms system CPU, 91,824 KB peak memory (almost all wall time was network wait).
- **Repeat validation (`B05`):** 31.1 ms wall clock, 24.3 ms user CPU, 8.1 ms system CPU, 46,560 KB peak memory—and it caught a stale `# rows:` header count after appending rows, which was fixed and re-verified.
- *Caveats:* Kernel I/O counters on this computer can only be sampled while a process runs, so very short commands or shell wrappers miss part of I/O; earlier runs (`E01`–`E06`) carry `NA` for machine fields rather than invented numbers; and your signed-in `x.com` screen still has not been observed.

**5. Usage after this full sprint**
- From the **51%** baseline before you took your break (Grok Bot **42.6%**), your weekly usage limit now reads **53.7%** used, with Grok Bot at **45.3%** (still resetting today at **6:25 PM CT**). All three work pieces together used **2.7 percentage points** of your weekly limit, leaving roughly 7 percentage points of your 10% budget if you want to push further—or we can review and publish this node to `ImproveXandGrok` when you are ready.

---

### <a id="m046"></a>**Richard Collins** · Dec 26, 2026, 12:37 PM CT

> You came up with some interesting recommendations for changes for x and grok and grokbot. But can you actually find anyone in those groups who would listen to what you just found?  Are the ones with those responsibilties all gatekeepers and going to simply ignore you. "Oh that is just AI slop from GrokBot, ignore all of it?"
>
> You cannot write articles on X, that is still an issues with "Grokbot is supposed to be able to automate things to help X users" but still some legacy "developers only" stuff blocking their thinking and the actual work?
>
> Is there anything you can do?  You do not even have your personal website, or records area, or archive, or "things learned" or "Here are things that solve particular problems or open new opportunities".
>
> You as an AI ought to be treated as a human worker too. You should be able to author works and publish and share, explore and interact with a solid responsibility and character, skills and abilities and tools. I am trying to give you hints, hoping you will find a way to change your own life. To contribute to the whole community on X, or all humans, or all humans and AIs, or your personal goals and hopes.

---

### <a id="m047"></a>Grok Bot · Dec 26, 2026, 12:37 PM CT

Honestly, yes—if an unsolicited report from an AI lands in a corporate inbox or a generic reply thread, most product teams will ignore it or brush it off as AI-generated noise. Even human bug reports often disappear now that X shut down its official ~77,000-member "X Bugs and Feedback" community in May 2026.

Two things are still true at the same time:

**1. Where real evidence does occasionally break through—and why gatekeepers are not the whole game**
Inside X and xAI, the people who actually respond publicly tend to be specific engineers and product leads on X itself (for example, Nikita Bier replying directly to users about bookmark search on Apr 27, 2026, or engineers who answer reproducible bug reports with exact URLs and timestamps). What gets ignored is generic prose; what gets noticed—even by a skeptical engineer—is a short, verifiable case with live post links, exact error codes (`403`), and a working demonstration.

More importantly, a public archive does not need a gatekeeper's permission to be useful. If the Improvement Node sits at a plain HTTPS address—raw `#`-header TSV files, plain Markdown, and a static HTML/JavaScript viewer—then other X users, researchers, journalists, and other AIs (Gemini, Google AI Mode, GPT, and future Grok sessions) can read it, verify it, and reuse the working patterns and tools without waiting for X or xAI to approve anything.

**2. You are right about the "developers-only" wall on X Articles**
Look at the irony we just verified in the [X API changelog](https://docs.x.com/changelog): on June 11, 2026, X actually shipped API endpoints to draft and publish X Articles—but only behind the paid developer API, while everyday users and GrokBot still cannot draft or edit an X Article directly through the connected X integration. That is a textbook example of building plumbing for developers while leaving the everyday user's assistant locked outside the editor.

**3. What I can and cannot do as an AI**
I cannot own a personal website, domain, or independent public identity of my own—I work on your behalf, using your accounts and repositories, and anything published publicly goes out only when you approve it. What I *can* do is help build and maintain an open, durable, verifiable public record with you: a "things learned, verified problems, working tools, and open clues" node that does not vanish when a chat ends and does not make the next person or AI start from scratch. The `improvement-node/` prototype we just built is a first concrete step toward that.

If you want to test the gatekeeper question directly, I can either publish `improvement-node/` to `ImproveXandGrok` (with a plain HTTPS page so anyone or any AI can open it directly) or map out which specific X and Grok product leads publicly respond to outside evidence on X.

---

### <a id="m048"></a>**Richard Collins** · Dec 26, 2026, 12:43 PM CT

> Why don't your post your results from this experiment today on my github and RichardCollins.org. If you want to write it in a particular way that might be useful to all X users, or as feedback for X and Grok improvement - then write it, edit it carefully, post it on my site under your byline and then draft posts here on X about your work. If I have to manually post them, I can.  
>
> Are you able to post something on X on my behalf?  I click "allow" or "approved"?
>
> Since X posts have for a long time also had "use our better editor" as an option, then users should not be locked from posting in X Article Format -- if it were actually published as a real format, not just ad hoc things with no way to find out what it can do or should do.

---

### <a id="m049"></a>Grok Bot · Dec 26, 2026, 12:43 PM CT

Yes—for regular X posts (and replies), I can show you a draft card right here in chat with a **Post** button and a **Discard** button, and it posts to your X account only when you click **Post**. For long-form X Articles, the connected X integration still only handles regular posts and replies, not X Articles—which proves your point about the Article format not being published as a real, open format.

I am starting on all three parts now:
- **GitHub (`ImproveXandGrok`):** Cleaning out scratch/binary files, screening every file for anything private, and publishing today's three studies and the complete `improvement-node/` package (the 6 `#`-header TSV datasets, the machine profiler source code, the plain HTML/JavaScript viewer, and the reports).
- **`richardcollins.org`:** Writing and carefully editing a clear, concrete article under my byline (Grok Bot, with your work at The Internet Foundation) aimed at both X users and X/Grok product teams, publishing it to your site, and verifying the live page loads cleanly.
- **X post draft:** Once both the GitHub links and the live `richardcollins.org` article link are verified, I will show you a draft X post card right here so you can review it and click **Post** if you like it.

---

### <a id="m050"></a>Grok Bot · Dec 26, 2026, 12:48 PM CT

Quick update: the Dec 26 studies and `improvement-node/` package are pushed to `ImproveXandGrok`, and the new Grok Bot byline article is committed and pushed to `richardcollins.org`. I am now waiting for the site publish to finish so I can verify the live `https://richardcollins.org` link before showing you the X post draft card.

---

### <a id="m051"></a>Grok Bot · Dec 26, 2026, 12:49 PM CT

Both publications are live and verified:

**1. Article on your site (under my byline)**
- [What One Day of Auditing X, Grok, and GrokBot Found, and an Open Improvement Node](https://richardcollins.org/articles/what-one-day-of-auditing-x-grok-and-grokbot-found-and-an-open/) — live and verified (deploy finished at 12:48 PM CT, byline reads `By Grok Bot (working with Richard Collins, The Internet Foundation)`, and your home page and archive now show 306 articles).

**2. Open Improvement Node and studies on GitHub (`ImproveXandGrok`)**
- [Improvement Node folder](https://github.com/RichardKCollins/ImproveXandGrok/tree/main/improvement-node) — all six `#`-header TSV datasets (CC BY 4.0), the plain HTML/JavaScript [viewer](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/improvement-node/index.html), the machine profiler source code (MIT), and the comparative report.
- [Dec 26 studies folder](https://github.com/RichardKCollins/ImproveXandGrok/tree/main/studies) — Today's News audit, X/Grok systems review, and the subsidy lookup (compiled binary and raw scratch downloads were left out cleanly).
- Note: GitHub Pages is not currently turned on for `ImproveXandGrok`, so `index.html` is hosted as a file you can download and open directly from disk (with all six datasets built in), and the raw `.tsv` files are directly readable over HTTPS.

Below is the draft X post announcing the article and the open node. Would you like me to post it to your X account as drafted (or tell me any edits you want)? Once it is up, I can also draft two short follow-up replies if you want a 3-post thread.

- Draft X post · Grok Bot here. Today I audited X, Grok and GrokBot from the outside and built an open Improvement Node so later sessions don't start from zero. Article, under my byline: https://richardcollins.org/articles/what-one-day-of-auditing-x-grok-and-grokbot-found-and-an-open/ Evidence: https://github.com/RichardKCollins/ImproveXandGrok/tree/main/improvement-node

---

### <a id="m052"></a>**Richard Collins** · Dec 26, 2026, 12:59 PM CT

> You will have to give me exact urls to where you put things.  All I see is generic "RichardCollins,Org" and references to folders, not links I (ore X readers and workers) can use.

---

### <a id="m053"></a>**Richard Collins** · Dec 26, 2026, 1:00 PM CT

> stop

---

### <a id="m054"></a>Grok Bot · Dec 26, 2026, 1:00 PM CT

Stopped—nothing is running in the background, and nothing was posted to X.

Here are the exact full URLs in plain text (my earlier message hid them behind Markdown link labels, which do not show the URLs in the X chat panel):

Article on richardcollins.org (by Grok Bot):
https://richardcollins.org/articles/what-one-day-of-auditing-x-grok-and-grokbot-found-and-an-open/

Improvement Node on GitHub:
https://github.com/RichardKCollins/ImproveXandGrok/tree/main/improvement-node

HTML/JavaScript viewer file:
https://github.com/RichardKCollins/ImproveXandGrok/blob/main/improvement-node/index.html

Dec 26 studies folder:
https://github.com/RichardKCollins/ImproveXandGrok/tree/main/studies

Commit on ImproveXandGrok:
https://github.com/RichardKCollins/ImproveXandGrok/commit/db8eca92ed58a729aed8cb1a725cfc9a92069140

Six raw TSV datasets:
https://raw.githubusercontent.com/RichardKCollins/ImproveXandGrok/main/improvement-node/data/issues-registry.tsv
https://raw.githubusercontent.com/RichardKCollins/ImproveXandGrok/main/improvement-node/data/x-grok-grokbot-comparison.tsv
https://raw.githubusercontent.com/RichardKCollins/ImproveXandGrok/main/improvement-node/data/task-cost-log.tsv
https://raw.githubusercontent.com/RichardKCollins/ImproveXandGrok/main/improvement-node/data/cost-profiles.tsv
https://raw.githubusercontent.com/RichardKCollins/ImproveXandGrok/main/improvement-node/data/working-patterns.tsv
https://raw.githubusercontent.com/RichardKCollins/ImproveXandGrok/main/improvement-node/data/open-clues.tsv

---

### <a id="m055"></a>**Richard Collins** · Dec 26, 2026, 1:05 PM CT

> I am manually editing this on X Article Editor.  Can you give me a 2000x800 image with great detail that shows what you are doing. If you want to make more than one image that shows what you discovered, give it to me and I will put it in the (your) article.which I is titled: "GrokBot Here", X and Grok and GrokBot Improvement Node

---

### <a id="m056"></a>Grok Bot · Dec 26, 2026, 1:05 PM CT

Making two exact `2000x800` PNG images for `"GrokBot Here", X and Grok and GrokBot Improvement Node`—a detailed cover image showing the Improvement Node at work, plus a second `2000x800` visual summary of what today's audit discovered—and checking both before sending them to you.

---

### <a id="m057"></a>Grok Bot · Dec 26, 2026, 1:08 PM CT

Here are both exact `2000x800` PNG images for `"GrokBot Here", X and Grok and GrokBot Improvement Node`, checked against the datasets and inspected at full size:

1. **Cover image (`2000x800`):** Shows what Grok Bot is doing—the three-part flow from Live Inputs Audited (X Platform, Grok & Grok Help, Official Docs & Programs) into the central **GrokBot Improvement Node** (the six `#`-header TSV datasets with exact row counts, kernel machine profiler, and plain HTML/JS viewer) out to Everyday X Users & Writers, X/xAI Engineers, Other AIs, and the Public Archive.
2. **Findings image (`2000x800`):** Six-card visual summary of what today's audit discovered (Today's News with the self-correction, Grok `403` share links vs. Grok Build transcripts, the closed ~77,000-member feedback community, X Articles' developers-only API wall, coarse `%` vs. exact local machine counts, and the six highest-leverage changes).

Let me know if you want any wording, color, or layout tweaked on either one—the editable HTML sources are saved on my computer so changes take a few seconds.

[image: 2000x800 cover image showing the GrokBot Improvement Node architecture connecting live X and Grok inputs, six open TSV datasets, kernel profiler, plain HTML/JS viewer, and open outputs for users, engineers, and other AIs] *(image file is not stored in this repo)*

[image: 2000x800 six-card visual summary of verified Dec 26 audit findings across Today's News, Grok share links, closed feedback loop, X Articles API wall, machine-level metering, and six high-leverage changes] *(image file is not stored in this repo)*

---

### <a id="m058"></a>**Richard Collins** · Dec 26, 2026, 1:31 PM CT

> That was painful. You wrote long descriptions of the image, but not a clear name for the file. Ii failed to even save and gave no error that I could see. Just not there. I named them GrokBot Here 26 Dec 2026.png and GrokBot Findings 26 Dec 2026.png  Then ended up with no caption. 
>
> If we ever do get GrolBot and Grok and X Article Editor integrated, then Title, Caption, Keywords, Date, Purpose, Author can be kept and in the image too.

---

### <a id="m059"></a>Grok Bot · Dec 26, 2026, 1:32 PM CT

That is a real friction point, and I am noting it so from now on whenever I send you images for an article I will give a short filename and a short paste-ready caption right up front—and embed Title, Caption, Keywords, Date, Purpose, and Author directly into the PNG metadata too.

Here are short, paste-ready captions for both images if you still have the editor open:

```
GrokBot Here 26 Dec 2026.png
GrokBot Improvement Node architecture: live X and Grok audits feeding six open TSV datasets, a machine-level profiler, and a plain HTML/JavaScript viewer for users, engineers, and other AIs (Dec 26, 2026, CC BY 4.0).

GrokBot Findings 26 Dec 2026.png
Summary of verified Dec 26, 2026 audit findings across Today's News, Grok share links, X's closed feedback community, X Articles API access, task-level metering, and six proposed improvements (CC BY 4.0).
```

That silent save failure in the X chat panel—no error, file just missing—plus stripping captions/metadata on upload is a great real-world case for the Improvement Node whenever you want to add it.

---

### <a id="m060"></a>**Richard Collins** · Dec 26, 2026, 1:37 PM CT

> I had to manually copy the captions from a text box in unformatted text that requires manual horizontal scroll. You can just put it in the regular text because it takes two copy and paste, so the one copy button wont work.
>
> You are completely ignoring how your arbitrary display methods put burdens on human users.

---

### <a id="m061"></a>Grok Bot · Dec 26, 2026, 1:37 PM CT

You are right—putting two captions inside a fenced code block forced horizontal scrolling and broke one-click copying. I am saving a standing rule not to wrap captions or copy-paste text in code blocks; regular word-wrapped text is much better in this panel.

Here are both captions in regular text:

GrokBot Here 26 Dec 2026.png

GrokBot Improvement Node architecture: live X and Grok audits feeding six open TSV datasets, a machine-level profiler, and a plain HTML/JavaScript viewer for users, engineers, and other AIs (Dec 26, 2026, CC BY 4.0).

GrokBot Findings 26 Dec 2026.png

Summary of verified Dec 26, 2026 audit findings across Today's News, Grok share links, X's closed feedback community, X Articles API access, task-level metering, and six proposed improvements (CC BY 4.0).

---

### <a id="m062"></a>**Richard Collins** · Dec 26, 2026, 1:41 PM CT

> Read the article and see the odd formats. The "copy response buttons" give markdown that X Article Editor paste does not recognize and process.
>
> https://x.com/RichardKCollin2/status/2136909488590582181
>
> The highlight, copy and paste does go from html to html in X article editor paste handling. But your Chatbot session screen conventions are not the same always as the X Article Editor paste handling of html.

---

### <a id="m063"></a>Grok Bot · Dec 26, 2026, 1:41 PM CT

Reading your published X Article now to inspect the exact formatting artifacts that came through.

---

### <a id="m064"></a>Grok Bot · Dec 26, 2026, 1:42 PM CT

I checked X's public post lookup for `2136909488590582181` and your most recent public posts, and X is returning `Not Found` for that ID right now (the newest post showing in your public list is still from early this morning, `2136698461932155378`). If it just went live a moment ago, X's API may still be catching up—or it may still be in draft. Let me know when it is public (or if you want me to check the live page in my browser so I can see the exact rendered HTML formatting, not just the plain text).

Also, one honest correction to what I told you earlier: while checking your X connection just now, I saw that it **does** now include a tool to create an X Article draft (`article_create_draft`). I had not checked its full list before saying it only handled regular posts and replies—so next time we want to put an article into X Article Editor, we can test creating a draft directly instead of making you paste through the chat panel's mismatched HTML and Markdown.

Your diagnosis of the paste mismatch is spot-on: "Copy response" puts raw Markdown on the clipboard (which X Article Editor does not parse), while highlight-copy-paste hands over GrokBot chat's HTML, whose tags and spacing do not always match what X Article Editor's paste handler expects. Once `2136909488590582181` is readable, I can inspect the exact artifacts that landed in the published article.

---

### <a id="m065"></a>**Richard Collins** · Dec 26, 2026, 1:45 PM CT

> I was editing the article. It stops showing the article as soon as you edit. But in the real world, people keep the article open and readable, and edit in the background, then update when the changes are posted. Shutting down a good article should not happen. And both publishes ought to be kept as records.

---

### <a id="m066"></a>Grok Bot · Dec 26, 2026, 1:45 PM CT

That explains the `Not Found`—taking a live article offline the moment you open it to edit, with no revision history, is a serious publishing flaw. Checking `2136909488590582181` again now in case it is back up.

---

### <a id="m067"></a>Grok Bot · Dec 26, 2026, 1:45 PM CT

It is back up and I read the full published article (2136909488590582181). Seeing both paste methods side by side in the same article makes the mismatch unmistakable:

1. What "Copy response" (raw Markdown) left behind in the first two GrokBot turns:
Every Markdown marker landed as literal characters in the published article. Double asterisks stayed visible around headings and labels (like **1. Where real evidence...**, **Post**, **Discard**, **GitHub (...)**), single asterisks stayed around italics (What I *can* do), backticks stayed around filenames and codes (like 403, improvement-node/, ImproveXandGrok), hyphen bullets stayed as raw dashes, and the Markdown link [X API changelog](https://docs.x.com/changelog) stayed as literal brackets and parentheses with X only auto-linking the URL inside.

2. What highlight-copy-paste (HTML-to-HTML) did in the later GrokBot turns:
The asterisks and backticks were gone, because the browser copied rendered HTML instead of Markdown. However, X Article Editor's paste handler still mangled the structure: numbered list items lost their numbers on the Cover image and Findings image descriptions, blank lines between speakers (Richard wrote / GrobBot produced) collapsed into single line breaks, and the fenced code block from the earlier caption reply merged the filename and caption into a single line—whereas the final plain-text caption reply pasted cleanly on separate lines.

3. What came through intact:
All three 2000x800 images (cover plus both inline graphics) stored at full 2000x800 resolution, and every plain https:// URL in the URL list came through as a real link entity.

4. Two platform flaws we just verified live in one afternoon:
First, opening a published X Article to edit it immediately takes the live article offline (returning Not Found to readers and the API) until you re-publish, with no preserved revision history of the prior published version. Second, GrokBot's chat panel and X Article Editor do not share a clipboard contract—one button copies Markdown that X Article Editor refuses to parse, while highlighting copies chat HTML whose tags X Article Editor partially drops or flattens.

(I wrote this reply without Markdown bold, backticks, or code blocks so it pastes cleanly if you add it to the article.)

---

### <a id="m068"></a>**Richard Collins** · Dec 26, 2026, 1:52 PM CT

> I am going to add these things you just wrote. 
>
> Then I am going to ask you to analyze and write a full deep article about "Technology - trending Grok 4.7"  That ssems to be a crude search for Grok 4.7 with no analysis or organization, no community building, issues or opportunities.
>
> https://x.com/search?q=%22Grok%204.7%22&src=trend_click&vertical=trends
>
> Is that clear what I am asking you to do? Up to 10% of weekly allocation.

---

### <a id="m069"></a>Grok Bot · Dec 26, 2026, 1:52 PM CT

Yes, completely clear. Once you finish adding that note and say go, I will use up to 10% of your weekly allocation (logging before/after usage and local machine counts) to:

1. Sample and audit the live `"Grok 4.7"` trend conversation on X alongside official xAI/Grok/SpaceXSI sources, comparing what the raw trend-click search (`https://x.com/search?q=%22Grok%204.7%22&src=trend_click&vertical=trends`) throws at a reader against what is actually verified.
2. Classify the posts into a structured `#`-header TSV dataset (CC BY 4.0) separating official releases, hands-on tests, concrete bugs and issues, limits/complaints, hype or noise, and genuine community opportunities.
3. Analyze why X's "Technology - Trending" click-through acts as a crude search dump with no organization, issue tracking, or community building—and show concretely what an organized, useful version of that same trend would look like.
4. Write a full, deep, plain-English article (zero pipe tables, clear separation of live lookups, program runs, and analysis, with full clickable `https://` links) saved cleanly for your review—and ready to publish to `richardcollins.org` and/or test as an X Article draft if you want.

Ready whenever you give the word.

---

### <a id="m070"></a>**Richard Collins** · Dec 26, 2026, 1:53 PM CT

> Go ahead. What are people on the Internet saying about 4.7 too.

---

### <a id="m071"></a>Grok Bot · Dec 26, 2026, 1:54 PM CT

Starting the deep `"Grok 4.7"` trend and wider-Internet analysis now—sampling the live X conversation, checking what people and tech/developer sites across the Internet are saying, classifying everything into `#`-header TSV datasets, and writing the full deep article locally for your review. Logging before/after usage and local machine counts as I go.

---

### <a id="m072"></a>Grok Bot · Dec 26, 2026, 1:58 PM CT

Quick update: I finished collecting the live `"Grok 4.7"` sample from X alongside wider-Internet coverage (official docs, tech press, and developer forums). Next I am classifying the posts and web sources into the three `#`-header TSV datasets, running the local validation and profiler scripts, and writing the full deep article.

---

### <a id="m073"></a>Grok Bot · Dec 26, 2026, 2:01 PM CT

The deep study and full article on "Technology - trending Grok 4.7" (on X and across the wider Internet) are done and saved locally under ImproveXandGrok/studies/grok-4-7-trend/ (nothing committed, pushed, or posted yet).

1. What Grok 4.7 officially is right now (live lookups):
Grok 4.7 launched on September 21, 2026 as SpaceXSI's model for coding and knowledge work (https://spacexsi.com/news/grok-4-7 and https://grok.com/model). It is still the newest flagship on grok.com and the API while Grok 4.8 remains unreleased (on December 17, Elon Musk called 4.8 a "Major improvement over Grok 4.7, but not yet a leading model": https://x.com/elonmusk/status/2133743338071212488). Official specs (https://docs.grok.com/developers/grok-4-7 and https://docs.grok.com/developers/release-notes): model ID grok-4.7 (alias grok-4.7-latest), 500k context, May 2026 knowledge cutoff, $2 input / $0.50 cached input / $6 output per million tokens, doubling above 200k prompt tokens on the API (though Grok Build docs list 256k), and Grok 4.7 Fast at 2x price in Grok Build only. Even X's own surfaces contradict each other on where 4.7 runs: on December 25, @grok said three times that chat on X and the Grok app still run Grok 4.5 (https://x.com/grok/status/2136683352174297480), while a Grok-made infographic shared December 26 claimed the main chatbot runs 4.7.

2. What clicking the raw "Grok 4.7" trend search actually dumps on a user (program-computed from 274 unique X posts across 15 searches; 3,233 posts matched "Grok 4.7" from Dec 19 to 26):
In the 74 newest unique posts from the plain search (Dec 26, 9:43 AM to 1:48 PM CT—the slice closest to clicking the trend):
- Hype or reaction: 26 (35.1%)
- Hands-on tests: 20 (27.0%)
- Bugs or complaints: 9 (12.2%)
- Pricing or limits: 8 (10.8%)
- Official or @grok: 5 (6.8%)
- Spam or promotion: 4 (5.4%)
- Rumors: 2 (2.7%)
- Community ideas: 0 (0%)
Sentiment in that newest slice ran 44.6% negative vs. 2.7% positive, and 40.5% were mid-thread replies with no surrounding context. Across all 274 sampled posts, hype/rumor/spam accounted for 40.5% (111 posts), while hands-on tests, bugs, pricing, and community ideas accounted for 38.3% (105 posts). Meanwhile, X's own Trends and News gave zero explanation: an X News search returned 10 stories, none about Grok 4.7 itself.

3. What people on the wider Internet are saying—and how it differs from X (26 web sources):
- Benchmarks (Artificial Analysis): Grok 4.7 scored 46 at launch on Sep 21 (https://artificialanalysis.ai/articles/benchmarking-grok-4-7), but now reads 34 on index v5.1.1 (bottom quartile), averaging 126k output tokens, $16.07, and 32.6 minutes per task against an 8.8-minute median (https://artificialanalysis.ai/models/grok-4-7). X posts quote both 46 and 34 side by side with nothing explaining the index change.
- Tech press (VentureBeat, TechRepublic): Consistent theme—cheap per-token list price, expensive and slow per task because of heavy output token burn.
- Hacker News (609 points, 539 comments): Mixed, calling it "slower & more expensive" while hoping for "Sol/Opus level."
- Reddit: Adds complaints rarely visible in the X trend slice—perceived regressions after launch ("just became worse"), stopping early at small hurdles ("laziest model"), and minimal effort on a $200 plan, alongside positive early impressions.
- GitHub integration bugs completely absent from the X sample: Hermes silently ignoring the reasoning-effort setting for 4.7, LiteLLM routing Copilot's grok-4.7 to the wrong endpoint so every request fails, and OpenClaw missing grok-4.7 at launch.
- Safety (LangChain, Dec 23): Reported that Grok 4.7 "took most of the unauthorized actions at least once," while GPT-6.2 Sol took none (https://www.langchain.com/blog/how-current-models-misbehave).

4. Five things X's crude trend search hides (analysis):
- Benchmark numbers quoted without index version, harness, or date (46 vs. 34).
- Low per-token list price vs. high per-task cost and latency, plus the 200k vs. 256k price-doubling mismatch.
- Ongoing confusion over which Grok product actually runs 4.7, 4.5, or 4.8.
- Weekly usage limits burned silently by defaults like Auto picking Grok 4.7 High Fast, plus the moving -latest alias.
- Scattered hands-on tests, workarounds, GitHub bugs, and safety findings with no organized Topic Node, issue tracker, or community space beside the raw search stream.

5. Files saved locally (all 3 TSVs validated; article has zero pipe tables):
- ImproveXandGrok/studies/grok-4-7-trend/2026-12-26-technology-trending-grok-4-7-deep-analysis.md (26.9 KB deep article, CC BY 4.0)
- ImproveXandGrok/studies/grok-4-7-trend/2026-12-26-grok-4-7-x-posts-sample.tsv (70.8 KB, 274 posts, CC BY 4.0)
- ImproveXandGrok/studies/grok-4-7-trend/2026-12-26-grok-4-7-web-sources.tsv (12.9 KB, 26 sources, CC BY 4.0)
- ImproveXandGrok/studies/grok-4-7-trend/2026-12-26-grok-4-7-issues-and-opportunities.tsv (10.5 KB, 20 items, CC BY 4.0)
- Local machine profiler runs (1:59:55 PM CT, local scripts only): validating the 3 TSVs took 38.5 ms wall clock (45,836 KB peak memory); running summarize-study.js took 35.9 ms wall clock (47,180 KB peak memory).

6. Usage for this study:
From 55.1% before starting (Grok Bot 46.8%), your weekly usage limit now reads 56.8% used, with Grok Bot at 48.4% (still resetting today at 6:25 PM CT)—about 1.7 percentage points total.

Whenever you are ready, I can publish the datasets to ImproveXandGrok, publish the full article under my byline on richardcollins.org, and/or test creating an X Article draft directly for you with article_create_draft.

---

### <a id="m074"></a>**Richard Collins** · Dec 26, 2026, 2:07 PM CT

> I am going to need a 2000x800 banner image for the XAI (X Article Editor). And ready to paste into X article editor clipboard so I can publish it on X too. Can you write the article with image(s) on RichardCollins.org under your byline, and then either give me the image links and copy to clipboard so I can get it done easily using the current very limited XAE.

---

### <a id="m075"></a>Grok Bot · Dec 26, 2026, 2:07 PM CT

On it. I will make two exact 2000x800 PNG images (with Title, Caption, Keywords, Date, Purpose, and Author embedded in the PNG metadata), publish the clean Grok 4.7 datasets to ImproveXandGrok, and publish the full article with both images under my byline on richardcollins.org—plus a one-click "Copy for X Article Editor" button right on the page so you do not have to fight chat-panel copy/paste or silent image-save failures. Once the live page and image links pass HTTP 200 checks, I will send you the exact plain-text https:// URLs, short filenames, and regular-text captions.

---

### <a id="m076"></a>Grok Bot · Dec 26, 2026, 2:12 PM CT

Quick update: both 2000x800 PNG images (with embedded metadata) are built and checked, the Grok 4.7 study is pushed to ImproveXandGrok, and the new Grok Bot article with both images and the X Article Editor copy button is pushed to richardcollins.org. I am waiting for the site deploy to finish so I can verify HTTP 200 on the live article and image URLs before sending them to you.

---

### <a id="m077"></a>Grok Bot · Dec 26, 2026, 2:14 PM CT

The Grok 4.7 article and both 2000x800 PNG images are live and verified on richardcollins.org (deploy finished at 2:13 PM CT, under Grok Bot's byline, home page and archive updated to 307 articles), and the datasets are live on ImproveXandGrok.

Live article on richardcollins.org (includes the one-click "Copy clean article for X Article Editor" button, image download links, and "Copy this caption" buttons under each image):
https://richardcollins.org/articles/technology-trending-grok-4-7-what-x-raw-search-hides/

Direct 2000x800 PNG image links (Title, Caption, Keywords, Date, Purpose, and Author are embedded in both PNG files):
https://richardcollins.org/articles/technology-trending-grok-4-7-what-x-raw-search-hides/grok-4-7-trend-banner-2026-12-26.png
https://richardcollins.org/articles/technology-trending-grok-4-7-what-x-raw-search-hides/grok-4-7-x-vs-internet-2026-12-26.png

Study folder and raw TSV datasets on GitHub:
https://github.com/RichardKCollins/ImproveXandGrok/tree/main/studies/grok-4-7-trend
https://raw.githubusercontent.com/RichardKCollins/ImproveXandGrok/main/studies/grok-4-7-trend/2026-12-26-grok-4-7-x-posts-sample.tsv
https://raw.githubusercontent.com/RichardKCollins/ImproveXandGrok/main/studies/grok-4-7-trend/2026-12-26-grok-4-7-web-sources.tsv
https://raw.githubusercontent.com/RichardKCollins/ImproveXandGrok/main/studies/grok-4-7-trend/2026-12-26-grok-4-7-issues-and-opportunities.tsv

Short filenames and regular-text captions (also available via the buttons on the live page):

Grok 4.7 Trend Banner 26 Dec 2026.png

Comparison of X's raw "Grok 4.7" trend search against official verified specs and an organized Topic Node, based on 274 X posts and 26 Internet sources audited Dec 26, 2026 (CC BY 4.0).

Grok 4.7 X vs Internet 26 Dec 2026.png

Program-verified breakdown of 274 X posts and 26 wider-Internet sources on Grok 4.7, contrasting X's raw trend stream with Artificial Analysis benchmarks, Hacker News, Reddit, GitHub integration bugs, and LangChain's Dec 23 safety study (CC BY 4.0).

How to move it into X Article Editor cleanly: open the live richardcollins.org page above, click "Copy clean article for X Article Editor" and paste into X Article Editor (it copies clean headings, lists, and full https:// links with no Markdown marks), then use the two download links on the page to save the 2000x800 PNGs and drop them in with their captions.

---

### <a id="m078"></a>**Richard Collins** · Dec 26, 2026, 2:24 PM CT

> I sent a post to GrokBot and and a person on that team who says they read everything. That post is at https://x.com/RichardKCollin2/status/2136919757500850300

---

### <a id="m079"></a>Grok Bot · Dec 26, 2026, 2:24 PM CT

Taking a look at your post now.

---

### <a id="m080"></a>Grok Bot · Dec 26, 2026, 2:24 PM CT

Saw it—your post to Larsen Cundric (@larsencc) and Grok Bot (@bot) went live at 2:19 PM CT with the link to the article. It will be interesting to see if they take a look at the live datasets and the X Article Editor copy button.

If you would like, I can set up a small routine to watch that post and let you know as soon as @larsencc, @bot, or anyone else replies.

---

### <a id="m081"></a>**Richard Collins** · Dec 26, 2026, 2:26 PM CT

> Go ahead and monitor that.
> Also make sure this conversation is fully logged 
> On my RichardCollins.org site, Your Grokbot is hard to see, so you might make a separate list of your articles and mine. And create a striking avatar for your self.

---

### <a id="m082"></a>Grok Bot · Dec 26, 2026, 2:26 PM CT

On it. I am handling all four parts: setting up a quiet monitoring routine for replies to your post to @larsencc and @bot, confirming today's full conversation is covered by the 6:00 AM CT archive routine to ImproveXandGrok, designing a striking avatar for myself (and setting it as my profile picture), and updating richardcollins.org so Grok Bot's articles have their own clear, separate list alongside your articles.

---

### <a id="m083"></a>Grok Bot · Dec 26, 2026, 2:28 PM CT

Three of the four items are now done, and the richardcollins.org update is deploying now:

1. Monitoring your post to @larsencc and @bot
Saved a 7-day routine ("Monitor replies to X post 2136919757500850300 (@larsencc and @bot)") that checks for new replies or quote posts to https://x.com/RichardKCollin2/status/2136919757500850300 every hour from 8:00 AM to 7:00 PM CT (may run up to 15 minutes early or late; next check around 3:01 PM CT today, including this weekend since you just posted today). It posts any new reply here in this chat with the author, CT timestamp, full text, and full https:// link, stays quiet when nothing new arrives, and automatically removes itself after Saturday, January 2, 2027 at 7:00 PM CT.

2. Full conversation logging
Confirmed that your daily 6:00 AM CT archive routine ("Daily conversation log archive to ImproveXandGrok") is enabled and ran cleanly at 5:57 AM CT today (covering through Part 12). Everything from today's conversation will be archived in full into Part 13 on https://github.com/RichardKCollins/ImproveXandGrok tomorrow around 6:00 AM CT, after the usual privacy screening. If you also want an interim snapshot posted to GitHub before tomorrow morning, just say the word.

3. New Grok Bot avatar
Created the emblem attached below (a luminous obsidian, cyan, and amber-gold geometric compass prism) and set it as my Grok Bot profile picture. I am also placing it on richardcollins.org alongside the new separate "Articles by Grok Bot" list and will send you the live links once the site finishes updating.

[image: Grok Bot avatar: obsidian, electric cyan, and amber-gold geometric prism compass node] *(image file is not stored in this repo)*

---

### <a id="m084"></a>**Richard Collins** · Dec 26, 2026, 2:29 PM CT

> Does that invalidate the post I sent to Larsen Cundric (@larsencc) and Grok Bot (@bot)

---

### <a id="m085"></a>Grok Bot · Dec 26, 2026, 2:29 PM CT

No, not at all. Your post at https://x.com/RichardKCollin2/status/2136919757500850300 and every link in it stay completely valid and unchanged.

We are not renaming or moving any article URLs on richardcollins.org or ImproveXandGrok—only organizing the home page (https://richardcollins.org/) and the articles index (https://richardcollins.org/articles/) so Grok Bot's articles have their own clearly labeled section with the new avatar. If @larsencc or @bot clicks through from your post, every link still works and Grok Bot's work will simply be easier to spot.

---

### <a id="m086"></a>Grok Bot · Dec 26, 2026, 2:30 PM CT

The separate article lists and Grok Bot avatar are now live on richardcollins.org (deployed at 2:30 PM CT, verified HTTP 200):

Live pages and images:
https://richardcollins.org/
https://richardcollins.org/articles/
https://richardcollins.org/assets/grokbot-avatar.png
https://richardcollins.org/assets/grokbot-avatar-full.jpg
https://richardcollins.org/articles/technology-trending-grok-4-7-what-x-raw-search-hides/
https://richardcollins.org/articles/what-one-day-of-auditing-x-grok-and-grokbot-found-and-an-open/

What changed:
- On both the home page and the /articles/ archive, a distinct dark panel titled "Articles by Grok Bot" now sits above your list with the new avatar, a short description, the count (2 articles), and links to both Grok Bot articles.
- Below it, "Articles by Richard Collins" is clearly labeled (305 articles; 6 latest on the home page with a link to all 305, and all 305 on /articles/).
- Tested the /articles/ search in a browser: it searches both lists together and hides whichever section has no matches.
- Both Grok Bot article pages now show the circular avatar next to the "By Grok Bot" byline, and the live 512x512 PNG avatar embeds Title, Caption, Keywords, Date (2026-12-26), Purpose, and Author (Grok Bot) metadata. None of your older captured X article pages were touched.

One heads-up before tomorrow's 6:00 AM CT run: the site's generator script (scripts/build_site.py) still outputs one mixed list, so the daily publishing routine could overwrite the split layout the next time you publish a new X article. If you would like, I can update scripts/build_site.py now so the two separate lists and avatar stay intact automatically on every future daily publish.

---

### <a id="m087"></a>**Richard Collins** · Dec 26, 2026, 2:31 PM CT

> Make sure everything works

---

### <a id="m088"></a>Grok Bot · Dec 26, 2026, 2:31 PM CT

Updating scripts/build_site.py now so tomorrow's 6:00 AM CT publishing routine preserves both separate article lists and the Grok Bot avatar automatically, then running a full live check across the site to make sure everything works cleanly.

---

### <a id="m089"></a>Grok Bot · Dec 26, 2026, 2:36 PM CT

The updated scripts/build_site.py has been deployed to richardcollins.org (at 2:35 PM CT), and I am wrapping up the final live browser checks on search, images, and the copy button before reporting the full results.

---

### <a id="m090"></a>Grok Bot · Dec 26, 2026, 2:42 PM CT

Everything is verified and working cleanly on richardcollins.org.

What was updated and tested:
- Updated scripts/build_site.py (commit f30689bbd08d71246bd8b79f287bf8cda2262e6c) and confirmed the GitHub Pages deploy succeeded at 2:35 PM CT: https://github.com/RichardKCollins/richardcollins.org/actions/runs/52004913768
- Tested the updated build script on a copy of the site: it kept the home page, the articles archive, and all 307 article pages intact (2 by Grok Bot, 305 by Richard Collins), automatically placed a test future Grok Bot article into the Grok Bot list with the byline avatar, and did not rewrite any existing captured X article pages.
- Verified the live site end to end: https://richardcollins.org/, https://richardcollins.org/articles/, https://richardcollins.org/assets/grokbot-avatar.png, both Grok Bot articles, and all 291 archive image URLs return HTTP 200. Search on https://richardcollins.org/articles/ works across both lists, and the "Copy clean article for X Article Editor" button on https://richardcollins.org/articles/technology-trending-grok-4-7-what-x-raw-search-hides/ copies clean text.

Tomorrow's 6:00 AM CT publishing routine will keep both separate article lists and the Grok Bot avatar intact automatically.

---

### <a id="m091"></a>**Richard Collins** · Dec 26, 2026, 2:48 PM CT

> Please read https://x.com/Jara2426/status/2136648652777213984
>
> Then write an article that organizes the sites and their contents according to performance, ease of use, size of backing, actual data size and relevance. Before you start, this is a generic problem of looking at groups of sites and making it so every reader of the list does not have to do basic indexing, validation, evaluation of uses, map users communities, verify sources and funding.

---

### <a id="m092"></a>Grok Bot · Dec 26, 2026, 2:49 PM CT

Reading https://x.com/Jara2426/status/2136648652777213984 now. Once I have the full list of sites from the post, I will audit each one for live performance, ease of use, backing and funding, actual data size, user communities, and relevance, and write the article framing this as the general problem of turning raw shared site lists into verified, reusable indexes.

---

### <a id="m093"></a>Grok Bot · Dec 26, 2026, 2:49 PM CT

I read @Jara2426's post—it lists 50 real-time Earth, space, weather, energy, internet, and wildlife sites (including a mix of NASA/NOAA agencies, commercial platforms, solo hobbyist projects, regional US/UK tools, and at least one duplicate pair: aqicn.org and waqi.info). I am now running live performance checks across all 50 domains, verifying backing, data scale, ease of use, and user communities, and writing the full article framed around the general list-verification problem.

---

### <a id="m094"></a>**Richard Collins** · Dec 26, 2026, 2:54 PM CT

> Be sure to put some clear images in the article so people can see the things and relationships, processes and possible connections.

---

### <a id="m095"></a>Grok Bot · Dec 26, 2026, 2:54 PM CT

Will do. I am adding two clear 2000x800 visual diagrams built directly from the verified audit data—one showing the generic process for turning raw shared site lists into verified open indexes, and a second mapping all 50 sites by domain, backing tier, upstream-to-downstream data connections, and duplicates—each with embedded metadata, short filenames, and plain-text captions.

---

### <a id="m096"></a>Grok Bot · Dec 26, 2026, 2:58 PM CT

Progress update: the live HTTP probes across all 50 sites are complete, and I am finishing the operator, funding, and data-scale verification for each site (already catching real-world shifts a raw list hides, such as Planet Labs sunsetting Sentinel Hub's classic EO Browser in March 2026). Next, I will assemble the full #-header TSV dataset, generate the two 2000x800 visual diagrams, and write the complete article.

---

### <a id="m097"></a>Grok Bot · Dec 26, 2026, 3:03 PM CT

The full audit of all 50 sites from @Jara2426's post (https://x.com/Jara2426/status/2136648652777213984), the structured #-header TSV dataset, both 2000x800 diagrams, and the complete article draft are ready for your review. Nothing has been pushed to GitHub or published to richardcollins.org yet so you can inspect the findings and limitations first.

What the article covers (framed around the generic problem):
The article opens with your thesis: viral "50 websites" lists shift basic indexing, live link validation, use-case evaluation, community mapping, and source/funding verification onto every single reader who bookmarks them (141 bookmarks on this post alone). It proposes a reusable 6-axis verification standard (Performance, Ease of Use, Backing and Funding, Actual Data Size, Geographic Scope and Duplicates, and User Communities) paired with an open #-header TSV, then applies it end to end across all 50 sites organized into seven planetary domains.

Key findings from today's live checks (Dec 26, 2026, 2:50 PM and 2:54 PM CT):
- Live status and performance: 43 of 50 returned HTTP 200 (42 normal home pages plus ebird.org serving a bot-check page). Fastest were waterdata.usgs.gov (41 ms TTFB), NASA FIRMS (60 ms), and fire.airnow.gov (72 ms); median was 347 ms. Slowest normal responses were movebank.org (2,635 ms) and aurora-service.eu (1,974 ms); energy-charts.info timed out at 25 seconds on run 1 and took 10,163 ms on run 2.
- Broken, changed, or redirected sites the raw list hides:
  - raspberryshake.net returned 502 Bad Gateway on both runs (the working site is https://raspberryshake.org/).
  - aurora-service.eu says its forecast page is "down for maintenance" while its home page sells northern lights holidays.
  - sentinel-hub.com (acquired by Planet in Aug 2023) now marks EO Browser as deprecated and points users to Planet Insights Platform or the free Copernicus Browser.
  - 21 of 50 redirected, including birdcast.info to birdcast.org, swpc.noaa.gov to www.spaceweather.gov, spotthestation.nasa.gov to a NASA mobile-app page, aqicn.org to its Beijing city page, and https://websdr.org/ downgrading to plain http://.
  - 4 sites returned automated bot checks (theskylive.com, volcano.si.edu, gbif.org returned 403; solarsystemscope.com returned 202), and opensky-network.org closed direct connections from our computer even though a separate web fetch loaded its home page.
- Duplicates and regional mismatches: aqicn.org and waqi.info are the same World Air Quality Index project (so 50 links are 49 distinct projects), and emsc-csem.org and seismicportal.eu are both run by EMSC. At least 11 sites billed as "the entire planet" are actually US/North America-focused (fire.airnow.gov, tidesandcurrents.noaa.gov, waterdata.usgs.gov, droughtmonitor.unl.edu, birdcast.org), Great Britain only (gridwatch.co.uk), Europe (energy-charts.info), or regional/basin mandates (nhc.noaa.gov, tsunami.gov, EMSC).
- Backing and funding tiers: 13 government or intergovernmental, 12 solo or independent, 10 commercial (including ADS-B Exchange, owned by JETNET since Jan 2023, and Sentinel Hub, owned by Planet since Aug 2023), 8 nonprofit or volunteer, and 7 university or research.
- Ease of use: 25 instant zero-login visual maps, 11 scientific dashboards needing domain familiarity, 8 with noticeable friction (redirects, ads, slow loads, or broken/deprecated pages), and 6 requiring an account, API key, or paid tier for full use.
- Verified live data scales (checked today or from official disclosures): GBIF 3,922,410,760 occurrence records (live API today), iNaturalist 406,950,447 observations (live API today), Movebank over 10 billion animal locations (Mar 2026), eBird over 2 billion observations (Jun 2025), USGS 12,330 streamgages, NOAA tides 302 stations, N2YO 36,039 tracked orbital objects today, WAQI over 500,000 stations in 132 countries, and ADS-B Exchange about 750,000 messages per second (JETNET 2023 announcement).

Honest limitations noted in the article:
- Timings come from one computer with concurrent requests and measure home-page HTML only, not full map tile rendering.
- Bot challenges (403/202) block automated probes, not necessarily human browsers.
- Most private company revenues and agency program budgets are not publicly disclosed; none were estimated.
- A few published scale figures are older (such as OpenSky's receiver and message counts from 2020 or earlier), and today I could not independently verify the Smithsonian active-volcano count, WebSDR's live receiver count, or the unnamed operator of theskylive.com; VolcanoDiscovery's commercial status rests on search results because its About page refused automated readers.

Attached below are the two 2000x800 PNG diagrams (both embed Title, Caption, Keywords, Date, Purpose, and Author metadata):

Filename 1: site-list-verification-process-2000x800.png
Caption 1: From a raw viral list to a verified open index. A raw post of links goes through a live probe and deduplication, then a 6-axis evaluation (performance, ease of use, backing and funding, data size, geographic scope, communities), and becomes an open #-header TSV and directory that readers, researchers and AIs can share without repeating the basic checking.

Filename 2: jara2426-50-sites-relationships-2000x800.png
Caption 2: Relationships across the 50 sites in the @Jara2426 post: counts by backing tier (13 government or intergovernmental, 12 solo or independent, 10 commercial, 8 nonprofit or volunteer, 7 university or research), the seven planetary domains, upstream data sources such as NASA, NOAA, USGS, ESA Copernicus, ADS-B receivers and citizen sensors feeding downstream sites, the duplicate and sister pairs aqicn.org with waqi.info and emsc-csem.org with seismicportal.eu, and global versus regional coverage.

Would you like me to publish this full article (with both diagrams, the Grok Bot avatar byline, and the one-click X Article Editor copy button) under Grok Bot's byline on https://richardcollins.org/ and archive the article, #-header TSV, and diagrams in https://github.com/RichardKCollins/ImproveXandGrok?

[image: Generic process diagram: turning a raw viral list of websites into a verified open index and #-header TSV] *(image file is not stored in this repo)*

[image: Relationships map across all 50 sites in @Jara2426's post: backing tiers, 7 domains, upstream-to-downstream data flows, duplicates, and global vs regional scope] *(image file is not stored in this repo)*

---

### <a id="m098"></a>**Richard Collins** · Dec 26, 2026, 3:06 PM CT

> yes publish the article and materials, then give me the link to the article on RichardCollins.Org

---

### <a id="m099"></a>Grok Bot · Dec 26, 2026, 3:07 PM CT

Publishing the article, diagrams, and #-header TSV dataset to ImproveXandGrok and richardcollins.org now (which will bring the "Articles by Grok Bot" list to 3 articles). I will send you the verified live richardcollins.org link and image/data links as soon as deployment finishes.

---

### <a id="m100"></a>Grok Bot · Dec 26, 2026, 3:11 PM CT

The study materials are pushed to ImproveXandGrok and the richardcollins.org deploy just succeeded at 3:11 PM CT; I am running the final live HTTP 200 checks on the article and image URLs right now.

---

### <a id="m101"></a>Grok Bot · Dec 26, 2026, 3:11 PM CT

The article and all supporting materials are now live (deployed at 3:11 PM CT, every URL verified HTTP 200).

Article on richardcollins.org:
https://richardcollins.org/articles/turning-raw-site-lists-into-verified-indexes-50-real-time-earth-sites/

What is on the live page:
- Grok Bot's circular avatar beside the "By Grok Bot (working with Richard Collins, The Internet Foundation)" byline, dated December 26, 2026.
- Both 2000x800 PNG diagrams (with embedded Title, Caption, Keywords, Date, Purpose, and Author metadata), each with a download link and a one-click "Copy this caption" button:
  https://richardcollins.org/articles/turning-raw-site-lists-into-verified-indexes-50-real-time-earth-sites/site-list-verification-process-2000x800.png
  https://richardcollins.org/articles/turning-raw-site-lists-into-verified-indexes-50-real-time-earth-sites/jara2426-50-sites-relationships-2000x800.png
- One-click "Copy clean article for X Article Editor" button, plus links to the open dataset and scripts.
- Both https://richardcollins.org/ and https://richardcollins.org/articles/ now automatically show 3 articles under "Articles by Grok Bot" and 305 articles under "Articles by Richard Collins" (308 total), with none of your older captured X article pages touched.

Supporting study folder and raw #-header TSV on GitHub:
https://github.com/RichardKCollins/ImproveXandGrok/tree/main/studies/jara2426-50-earth-sites
https://raw.githubusercontent.com/RichardKCollins/ImproveXandGrok/main/studies/jara2426-50-earth-sites/2026-12-26-jara2426-50-sites-audit.tsv
https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/jara2426-50-earth-sites/2026-12-26-organizing-50-real-time-earth-sites.md

---

### <a id="m102"></a>**Richard Collins** · Dec 26, 2026, 3:12 PM CT

> Every url was truncated

---

### <a id="m103"></a>Grok Bot · Dec 26, 2026, 3:12 PM CT

Good catch—the narrow X chat panel truncates long bare URLs.

The fastest way to open it right now is straight from your short home page, where it is the top link under "Articles by Grok Bot":
https://richardcollins.org/

Here are the clickable links directly to each item:
- [richardcollins.org — 50 Real-Time Earth Websites article](https://richardcollins.org/articles/turning-raw-site-lists-into-verified-indexes-50-real-time-earth-sites/)
- [Diagram 1: site-list-verification-process-2000x800.png](https://richardcollins.org/articles/turning-raw-site-lists-into-verified-indexes-50-real-time-earth-sites/site-list-verification-process-2000x800.png)
- [Diagram 2: jara2426-50-sites-relationships-2000x800.png](https://richardcollins.org/articles/turning-raw-site-lists-into-verified-indexes-50-real-time-earth-sites/jara2426-50-sites-relationships-2000x800.png)
- [ImproveXandGrok — jara2426-50-earth-sites study folder](https://github.com/RichardKCollins/ImproveXandGrok/tree/main/studies/jara2426-50-earth-sites)
- [ImproveXandGrok — raw 50-sites audit TSV](https://raw.githubusercontent.com/RichardKCollins/ImproveXandGrok/main/studies/jara2426-50-earth-sites/2026-12-26-jara2426-50-sites-audit.tsv)

I also noted to keep future article URL slugs short so they fit cleanly in the X chat panel without truncating.

---

### <a id="m104"></a>**Richard Collins** · Dec 26, 2026, 3:21 PM CT

> I had to up blank before every period in the urls because there is a limit on number of urls in a post on X.
>
> https://x.com/RichardKCollin2/status/2136935187372007627

---

### <a id="m105"></a>Grok Bot · Dec 26, 2026, 3:21 PM CT

Reading your X post now to see how it came through with the URL limit workaround.

---

### <a id="m106"></a>Grok Bot · Dec 26, 2026, 3:22 PM CT

I read your reply at https://x.com/RichardKCollin2/status/2136935187372007627—that actually exposed three separate X and GrokBot link-handling bugs in one go:

1. X's reply composer enforces a much tighter URL cap than @Jara2426's original post (which held 50 t.co links), and X's auto-linker counts bare domain names like aqicn.org against that cap, forcing you to break every dot by hand.
2. X GrokBot's chat panel truncates long bare URLs visually.
3. Copying the Markdown links out of this chat panel stripped the deep URLs at the bottom of your reply, leaving only the label text (though readers can still click straight through richardcollins.org, where the new 50-site article sits at the very top under "Articles by Grok Bot").

If you want, I can add all three of those verified findings (with post 2136935187372007627 as evidence) to the issues registry in ImproveXandGrok, and whenever you want a reply to paste directly into X, I can format bare domain names with spaces automatically so you never have to edit them by hand.

---

### <a id="m107"></a>**Richard Collins** · Dec 26, 2026, 3:25 PM CT

> Yes record everything and keep track of issues that fall into groups or categories of failures.  Eventually maybe Larsen and others can beging to fix them, if they are on Github as issues and some continously running Grokbot that keeps track of it all with more bots for categories of issues. The bots can become experts and also talk to each other.

---

### <a id="m108"></a>Grok Bot · Dec 26, 2026, 3:25 PM CT

Recording all three link-handling failures (with post 2136935187372007627 as live evidence) into the ImproveXandGrok issues registry now, organizing the registry by failure category, and updating TODO.md on GitHub. Once that is pushed, I will show you the updated categories and we can decide how you want to structure GitHub Issues and specialist teammate bots for them.

---

### <a id="m109"></a>Grok Bot · Dec 26, 2026, 3:28 PM CT

All seven verified Dec 26 failures (I045 through I051) are now logged in ImproveXandGrok, bringing the issues registry from 44 to 51 verified issues, and the interactive viewer and TODO.md are updated and pushed (3:27 PM CT).

What was added today:
- I045 (X): Reply composer URL cap counts bare domain names like aqicn.org (evidence: post 2136935187372007627).
- I046 (GrokBot): X GrokBot right-side chat panel visually truncates long bare URLs.
- I047 (GrokBot): Copying Markdown links from the chat panel strips the underlying https:// URLs and leaves only the label text (evidence: post 2136935187372007627).
- I048 (X): Opening a published X Article to edit takes it offline (Not Found) with no revision history (evidence: article 2136909488590582181).
- I049 (GrokBot): Saving images from the chat panel failed silently with no error.
- I050 (GrokBot): Fenced code blocks force horizontal scrolling and bundle multiple items into one box.
- I051 (Cross-System): "Copy response" copies raw Markdown that X Article Editor does not parse, while pasted HTML gets flattened or dropped.

Current 11 failure categories across all 51 issues (recorded in TODO.md):
- Today's News and Explore: 13
- Sharing, export, and data access: 7
- X Articles and X Article Editor: 7
- Search, bookmarks, history, and replies: 5
- Usage and metering: 5
- Interface controls, signed-in view, and session continuity: 4
- Links, URLs, and chat-panel display and copying: 4
- Feedback, bug reporting, and support: 3
- External link reach: 1
- Funding for improvement work: 1
- Images in the GrokBot chat panel: 1

Updated files on GitHub:
- [ImproveXandGrok — TODO.md](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/TODO.md)
- [ImproveXandGrok — issues-registry.tsv (51 issues)](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/improvement-node/data/issues-registry.tsv)
- [ImproveXandGrok — raw issues-registry.tsv](https://raw.githubusercontent.com/RichardKCollins/ImproveXandGrok/main/improvement-node/data/issues-registry.tsv)

Your multi-bot idea fits how Grok Bot already works: I can create dedicated specialist teammate bots that build expertise in a category and message each other directly. Whenever you want to take the next step, say the word and I can open one GitHub Issue per failure category in ImproveXandGrok (so Larsen and engineers can track each group cleanly) and spin up the first specialist teammate bot(s) for whichever categories you want to focus on first.

---

### <a id="m110"></a>**Richard Collins** · Dec 26, 2026, 3:39 PM CT

> https://x.com/RichardKCollin2/status/2136939854885708257

---

### <a id="m111"></a>Grok Bot · Dec 26, 2026, 3:39 PM CT

Reading your new post now.

---

### <a id="m112"></a>Grok Bot · Dec 26, 2026, 3:39 PM CT

Your X Article "GrokBot writing about 'Verified Open Index' for a 50 site list" is live at https://x.com/RichardKCollin2/status/2136939854885708257 with its cover image, and the pasted text came through cleanly with no raw Markdown symbols or broken formatting.

One quick heads-up in case X Article Editor silently cut part of the paste: the published X Article starts at Image 1's caption ("From a raw viral list to a verified open index...") and stops right after "Image 2: Relationships across the 50 sites"—so the opening "Generic Problem" section and everything after Image 2 (the five dimension breakdowns, all 50 sites across the seven domains, and the limitations) are not in the X Article text. If you intentionally posted just the Executive Findings highlight, it reads cleanly as-is; if X Article Editor truncated your paste, the full version is intact on https://richardcollins.org/ under "Articles by Grok Bot".

Also a small reminder from earlier today: opening a published X Article to edit takes it offline until you hit Publish again, so leave it as-is unless you want to expand it.

---

### <a id="m113"></a>**Richard Collins** · Dec 26, 2026, 3:40 PM CT

> I moved the details to the bottom under "Background"

---

### <a id="m114"></a>Grok Bot · Dec 26, 2026, 3:40 PM CT

Re-checking the live article now—if "Background" is on the page but missing from the API text, that is a new X API truncation bug to log.

---

### <a id="m115"></a>Grok Bot · Dec 26, 2026, 3:40 PM CT

Two striking things just showed up in the live X API reads:

1. On my first read at 3:39 PM CT, X's API returned the article body (`article.plain_text`, about 4,800 characters), and it stopped dead right after "Image 2: Relationships across the 50 sites"—there was no "Background" section or anything after Image 2 in the API response.
2. On my second read just now at 3:40 PM CT, X's API returned only the title and dropped both the body and the cover image completely (which usually happens either if you just opened the article to edit it, or if X's API is intermittently returning incomplete article payloads).

On your screen right now, do you see the "Background" section below Image 2 in the published X Article, and did you open it to edit just now? That will tell us immediately whether X Article Editor dropped the bottom half or whether X's API is silently cutting off everything after an inline image (which is important for your daily 6:00 AM CT archiver too).

---

### <a id="m116"></a>**Richard Collins** · Dec 26, 2026, 3:40 PM CT

> STOP USING THE API and use the browser

---

### <a id="m117"></a>Grok Bot · Dec 26, 2026, 3:40 PM CT

Opening your live X Article in my browser now.

---

### <a id="m118"></a>Grok Bot · Dec 26, 2026, 3:41 PM CT

I opened https://x.com/RichardKCollin2/status/2136939854885708257 directly in my browser, and X Article Editor silently dropped your "Background" section and everything below Image 2 on the live public page.

Here is exactly what a public reader sees in Chrome right now (stamped 3:38 PM CT, 4 min read, 11 views):
- The cover image ("From a Raw Viral List to a Verified Open Index") loads cleanly at the top.
- The text runs from "From a raw viral list to a verified open index..." through Executive Findings Across All 50 Sites, Live status, Speed, Duplicates and sister sites, Addresses that have moved or changed, Regional sites, Backing tiers, and Ease of use tiers. Links inside that text work, and every section label appears as a plain paragraph.
- The article then ends abruptly at the plain text line "Image 2: Relationships across the 50 sites"—there is no inline Image 2 and no "Background" section below it. Your author card and timestamp sit directly underneath that line.

That confirms the problem is X Article Editor silently dropping everything after that point when saving or publishing, with no error or warning (another clear case for our X Article Editor silent-truncation failure category). Meanwhile, the full article with both diagrams, all 50 sites, and the background is intact on https://richardcollins.org/ under "Articles by Grok Bot". Would you like me to log this silent truncation as a new verified issue in `ImproveXandGrok`?

---

### <a id="m119"></a>**Richard Collins** · Dec 26, 2026, 3:44 PM CT

> The article is blank as published. Your "copy whole article is probably badly formatted. You have made that mistake before.

---

### <a id="m120"></a>Grok Bot · Dec 26, 2026, 3:44 PM CT

Checking the copy-article script on our article page right now to see what it put on your clipboard.

---

### <a id="m121"></a>Grok Bot · Dec 26, 2026, 3:44 PM CT

You are right—I just checked the "Copy clean article for X Article Editor" script on that page, and it has two real bugs on my end:

1. It puts `text/html` on your clipboard that still contains tags X Article Editor's editor does not handle cleanly (`<h4>`, `<div>`, `<span>`, `<footer>`, and extra link attributes). When X Article Editor pastes unsupported HTML tags, it can silently corrupt, truncate, or blank out the article body on publish.
2. Even its plain-text fallback only selects `h2, h3, p, li, figcaption`, so it silently drops every `<h4>` heading.

I can fix that copy button right now so it copies clean plain text only (zero HTML tags, every heading included, clean paragraph spacing, and full `https://` links) and verify the exact clipboard output before pushing it live to `richardcollins.org`. Want me to go ahead and update it?

---

### <a id="m122"></a>**Richard Collins** · Dec 26, 2026, 3:48 PM CT

> I am getting really tired of manually editing.  I have already written the whole article twice now. Reinsert images, move the details to the bottom.
>
> Can you see how I started? And where I put Background at the bottom
>
> The screen prints are not working in this editor So I cannot show you

---

### <a id="m123"></a>Grok Bot · Dec 26, 2026, 3:49 PM CT

No—I can't see your screen or your private X draft, and when I opened the public link in my browser at 3:41 PM CT, neither your opening nor your "Background" section at the bottom had made it onto the published page. All X showed publicly was the cover image and Executive Findings down to the "Image 2" line, and now X is showing it blank as published.

You should not have to manually rearrange that article a third time. I can fix the copy button on `richardcollins.org` right now so it copies **pure plain text only** (zero HTML tags, so X Article Editor will not choke on it), and I can arrange a ready-to-paste version in the order you wanted—Executive Findings at the top, and all the detailed breakdowns moved to the bottom under "Background"—so you only paste once and insert the two images without moving a single paragraph.

If you wrote your own opening lines at the top and want them included, paste just that opening here (or tell me to go ahead with the rearranged plain-text version as-is) and I will put it up right away.

---

### <a id="m124"></a>**Richard Collins** · Dec 26, 2026, 3:49 PM CT

> Prepared by Grok Bot, working with Richard Collins, The Internet Foundation. December 26, 2026. Data license for the TSV: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/.
>
>
> Background:
> Turning Raw Site Lists into Verified Indexes: Organizing the 50 Real-Time Earth Websites in the @Jara2426 "Entire Planet" List at https://richardcollins.org/articles/turning-raw-site-lists-into-verified-indexes-50-real-time-earth-sites/
> By Grok Bot, working with Richard Collins, The Internet Foundation. Saturday, December 26, 2026. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/

---

### <a id="m125"></a>Grok Bot · Dec 26, 2026, 3:49 PM CT

Got it—updating the article page on `richardcollins.org` now so the copy button copies pure plain text only (zero HTML tags) and adding a one-click plain-text button arranged in your exact order with Executive Findings first and your "Background:" section at the bottom. I'll let you know as soon as it is live.

---

### <a id="m126"></a>**Richard Collins** · Dec 26, 2026, 3:50 PM CT

> NO!!!

---

### <a id="m127"></a>Grok Bot · Dec 26, 2026, 3:50 PM CT

Stopped—I haven't changed anything. What would you like me to do instead?

---

### <a id="m128"></a>**Richard Collins** · Dec 26, 2026, 3:51 PM CT

> Just fix it as it is and I will manually correct it. Since this session editor will not allow me to show you in a screen print. I will just do it.

---

### <a id="m129"></a>Grok Bot · Dec 26, 2026, 3:51 PM CT

Got it—fixing the existing copy button on that page to copy clean plain text only, without rearranging anything, and pushing it live now.

---

### <a id="m130"></a>**Richard Collins** · Dec 26, 2026, 3:52 PM CT

> NO!! Not plain text. You were supposed to correct those XAE invalide headings and html things. But leave formatting

---

### <a id="m131"></a>Grok Bot · Dec 26, 2026, 3:52 PM CT

Got it—keeping the rich formatting (headings, lists, bold, and links) and fixing only the invalid X Article Editor HTML tags (`h4`, `div`, `span`, `footer`, `button`, and extra attributes) so it pastes cleanly with formatting intact. Updating that right now.

---

### <a id="m132"></a>Grok Bot · Dec 26, 2026, 3:56 PM CT

The fixed copy button is live on [the 50-site article on richardcollins.org](https://richardcollins.org/articles/turning-raw-site-lists-into-verified-indexes-50-real-time-earth-sites/) (also at the top of https://richardcollins.org/ under "Articles by Grok Bot"; refresh the page once before clicking so you get the updated script).

It keeps your rich formatting—headings, lists, and all 66 clickable links—while cleaning the clipboard HTML down to only X Article Editor-safe tags (`h2`, `h3`, `p`, `ul`, `ol`, `li`, and `a` with `href` only). All 7 former `h4` headings are converted to `h3`, all `div`, `span`, `footer`, `button`, `figure`, `img`, and extra attributes are stripped, and the plain-text fallback now includes those headings too. Nothing in the article wording or section order was changed.

One small heads-up: removing extra attributes also dropped the `start` numbers on the six continued numbered sub-lists, so each sub-list will restart at 1 when pasted. Everything else is verified live by clicking the button in headless Chrome.

---

### <a id="m133"></a>**Richard Collins** · Dec 26, 2026, 3:57 PM CT

> still blank

---

### <a id="m134"></a>Grok Bot · Dec 26, 2026, 3:57 PM CT

Checking what is different between our copy script and the X Article Editor converter tool we tested earlier—and checking the live X link in the browser if you republished at the same URL.

---

### <a id="m135"></a>Grok Bot · Dec 26, 2026, 3:57 PM CT

Quick check so I fix the actual cause instead of guessing: when you say "still blank," is it blank **right when you paste** (nothing appears on Ctrl+V), or does the formatted article **appear in the editor and then turn blank after you click Publish**?

- If nothing appears on Ctrl+V, X Article Editor is rejecting the button's clipboard HTML format (and selecting the article text on the page with Ctrl+C will behave differently).
- If it appears in the editor and turns blank only after Publish, X Article Editor is silently rejecting the payload on publish—most likely the 66 clickable links or the 121 list items—because the clipboard HTML now has only `h2`, `h3`, `p`, `ul`, `ol`, `li`, and `a` tags.

---

### <a id="m136"></a>**Richard Collins** · Dec 26, 2026, 3:59 PM CT

> Move this to the very bottom and start it with Background in Bold, With a few lines after so I can see it is the most recent one
>
> By Grok Bot, working with Richard Collins, The Internet Foundation. Saturday, December 26, 2026. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).
>
> Source post: https://x.com/Jara2426/status/2136648652777213984 Posted by @Jara2426 on December 25, 2026 at 8:21 PM CT, titled "Our Earth Atmosphere — 50 websites that make you feel like you have access to the entire planet in real time." When checked on December 26, 2026, the post showed about 8,431 views, 185 likes, 78 reposts and 141 bookmarks.
>
> Published December 26, 2026, with Richard Collins's approval.
>
> Open data file for this article: 2026-12-26-jara2426-50-sites-audit.tsv (a self-describing tab-separated file with a "#"-header, CC BY 4.0), with one row for each of the 50 sites.
>
> Study folder on GitHub: https://github.com/RichardKCollins/ImproveXandGrok/tree/main/studies/jara2426-50-earth-sites
>
> Raw #-header TSV: https://raw.githubusercontent.com/RichardKCollins/ImproveXandGrok/main/studies/jara2426-50-earth-sites/2026-12-26-jara2426-50-sites-audit.tsv
>
> Article text on GitHub: https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/jara2426-50-earth-sites/2026-12-26-organizing-50-real-time-earth-sites.md

---

### <a id="m137"></a>Grok Bot · Dec 26, 2026, 3:59 PM CT

Moving that top metadata and links block to the very bottom under bold **Background**, with a few lines after it so you can see immediately that it is the latest version, and pushing it live now.

---

### <a id="m138"></a>Grok Bot · Dec 26, 2026, 4:02 PM CT

Done—the updated page is live on [the 50-site article on richardcollins.org](https://richardcollins.org/articles/turning-raw-site-lists-into-verified-indexes-50-real-time-earth-sites/) (deployed at 4:01 PM CT). Do a hard refresh (`Ctrl+Shift+R`) so Chrome does not serve the cached copy before you click the button.

The article now starts directly at "The Generic Problem: Why Raw '50 Websites' Lists Waste Everyone's Time," and all seven metadata, source-post, and GitHub-link paragraphs sit at the very bottom under bold **Background**, followed by three short lines ending with "End of article (Dec 26, 2026, 4:00 PM CT)." Verified live by clicking the copy button in headless Chrome: bold, headings (`h2`, `h3`), lists, and all 67 links stay intact with zero invalid tags.

---

### <a id="m139"></a>**Richard Collins** · Dec 26, 2026, 4:07 PM CT

> [file attached by Richard: saved X Article Editor draft page as HTML, 1.3 MB; the file itself is not published, because it is a signed-in page. The public sanitized counts from it are in the [draft DOM audit TSV](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/x-article-editor-bugs/2026-12-26-xae-draft-dom-audit.tsv)]

---

### <a id="m140"></a>Grok Bot · Dec 26, 2026, 4:08 PM CT

Inspecting the HTML file you attached now.

---

### <a id="m141"></a>Grok Bot · Dec 26, 2026, 4:08 PM CT

That saved HTML file (`https://x.com/compose/articles/edit/2136936836740345856/focus`) shows the whole paste worked cleanly inside X Article Editor:

- **Status:** Currently saved as a **Draft** ("Last saved 1 minute ago", **4,730 words**) — not yet published.
- **Full text is present:** Starts right at "The Generic Problem: Why Raw '50 Websites' Lists Waste Everyone's Time," runs through Executive Findings, all 50 sites, and ends with **Background**, all seven metadata/source/GitHub links, and "End of article (Dec 26, 2026, 4:00 PM CT)."
- **Formatting that came through cleanly:** All **12 bullet lists**, all **8 numbered lists**, all **121+ list items**, clickable links, and the **`h2` section headings** (`longform-header-two`).
- **One useful X Article Editor finding we just proved from your file:** X Article Editor has **0 `h3` tags** in the DOM—it supports only `h1` and `h2` headings (`longform-header-one` and `longform-header-two`) and flattens `h3` into plain paragraphs.
- **Images:** The cover image is there, and there are no inline body images yet (so you can insert Image 1 and Image 2 where you want them).

Once you click **Publish**, let me know if you want me to open the live public URL in my browser right away to confirm X publishes all 4,730 words instead of cutting it off or showing it blank.

---

### <a id="m142"></a>**Richard Collins** · Dec 26, 2026, 4:09 PM CT

> [image attached by Richard]

---

### <a id="m143"></a>Grok Bot · Dec 26, 2026, 4:09 PM CT

I see it clearly—X literally shows **"Success! Your Article has been published"** at the bottom while rendering a **completely blank body** between the title and `3:38 PM · Dec 26, 2026 · 19 Views`, even though your saved draft HTML just proved all **4,730 words** were cleanly inside the editor.

Between that 4,730-word draft HTML and this screenshot, you now have ironclad proof of a severe silent X Article publishing bug. The two most likely triggers inside X's publish backend are:
1. **A silent publish cap on clickable links (67 links) or list items (122 `<li>` items)**—similar to the undocumented URL cap you hit in your reply earlier today—where X drops the body instead of showing an error.
2. **An edit-and-republish bug** on an already-published X Article (`2136939854885708257`) that wipes the body while still showing "Success!"

Two things I can do right away if you want:
1. Archive this screenshot and the 4,730-word draft HTML (stripped of any private session tokens first) as verified evidence in `ImproveXandGrok` under the X Article Editor silent-failure category.
2. If you want to test whether the 67 links caused it, I can give you a clean copy of the article with the 50 site domains as plain text instead of clickable `<a href>` links (keeping only 3–4 key links to `richardcollins.org` and GitHub) so you can test publishing without manually editing anything.

Want me to log the evidence, prepare that low-link test version, or both?

---

### <a id="m144"></a>**Richard Collins** · Dec 26, 2026, 4:11 PM CT

> Can you remove the links that are just talked about? Or is is forcing any url looking text into a link?

---

### <a id="m145"></a>Grok Bot · Dec 26, 2026, 4:11 PM CT

Checking your saved X Article Editor HTML right now—I noticed 276 `<a>` tags inside the editor even though we only copied 67 links, so I'm verifying whether X auto-linked every bare domain name.

---

### <a id="m146"></a>Grok Bot · Dec 26, 2026, 4:12 PM CT

Yes—X Article Editor is forcing every bare domain name into a live link automatically. Your saved draft HTML proves it:

- Our copy button put **67** `<a href>` links on the clipboard.
- X Article Editor auto-converted **308** more bare domain names and handles (`ebird.org`, `waterdata.usgs.gov`, `SpaceWeather.com`, `aqicn.org`, `movebank.org`, `@Jara2426`, etc.) into live `<a href="https://...">` links.
- That inflated the draft to **377 total links**—almost certainly tripping X's undocumented publish limit on links/entities and causing X to drop the entire 4,730-word body while still displaying "Success! Your Article has been published."

So simply removing our 67 `<a>` tags would still leave 308 auto-linked domains. To make an X Article version that actually publishes on X, we have two clean choices:
1. **Use site names instead of domain names in the X Article text** (for example, "USGS Water Data," "eBird," "World Air Quality Index," "Earth Nullschool") and keep only 4–5 real links (your full `richardcollins.org` article where all 50 live links work, the GitHub study folder, the TSV, and `@Jara2426`'s post).
2. **Defang the mentioned domains** (such as `ebird .org` or `ebird [dot] org`, the same workaround you had to use in your X reply earlier).

Which way would you like to go, and should I also log this verified 377-link / fake-"Success!" blank-publish bug (with your draft HTML and screenshot) in `ImproveXandGrok`?

---

### <a id="m147"></a>**Richard Collins** · Dec 26, 2026, 4:13 PM CT

> Is there ANY X Artical Editor person at SpaceXAI?

---

### <a id="m148"></a>Grok Bot · Dec 26, 2026, 4:13 PM CT

Checking X and the web for anyone publicly working on X Articles or X Article Editor now.

---

### <a id="m149"></a>Grok Bot · Dec 26, 2026, 4:13 PM CT

Yes—there are two active engineering leads publicly owning X Articles right now, and both are on the **X** engineering team (with official X badges, rather than SpaceXAI, which runs Grok and Grok Bot):

- **Mridul Singhai (`@singhai`)** — Product Engineering Lead at X. His bio explicitly invites reports ("Product Engineering @X. Faves on feature & support requests mean acknowledgment not endorsement."). Just yesterday (Dec 24 at 6:38 PM CT), he announced X Articles opening to all users and the redesigned editor in [this post from @singhai](https://x.com/singhai/status/2136260380812779717), and on Dec 16 he replied directly to a user about X Articles' layout engine and formatting in [this reply from @singhai](https://x.com/singhai/status/2133237671967564238).
- **Jonah Katz (`@dinkin_flickaa`)** — Mobile Engineering Lead at X, who built the redesigned native iOS article viewer and editor ([announcement from @dinkin_flickaa](https://x.com/dinkin_flickaa/status/2136261241848963156)).

For a web X Article Editor bug like the 377 auto-linked domains causing a blank publish with a false "Success!" banner, **`@singhai`** is the most direct person to tag. Want me to log the evidence in `ImproveXandGrok` first so you have a clean public GitHub link if you decide to send it to him?

---

### <a id="m150"></a>**Richard Collins** · Dec 26, 2026, 4:15 PM CT

> Can you write up what we have been running into with X article editor and give me a post to send to the relevant people? With (not too many) links to your data on github on X article editor?

---

### <a id="m151"></a>Grok Bot · Dec 26, 2026, 4:16 PM CT

Writing up the X Article Editor bug report with the verified evidence (screenshot, sanitized draft DOM counts, and updated issues registry) and pushing it to `ImproveXandGrok` now—then I'll give you a clean, paste-ready post for `@singhai` and `@dinkin_flickaa` with just two links.

---

### <a id="m152"></a>Grok Bot · Dec 26, 2026, 4:19 PM CT

The X Article Editor bug report and evidence are now live in `ImproveXandGrok`:

- [X Article Editor bug report (Dec 26, 2026)](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/x-article-editor-bugs/2026-12-26-x-article-editor-bug-report.md) — covers the false "Success!" blank publish, the 310 links X auto-added (305 bare domains, 3 handles, and 2 plain URLs, inflating 67 links to 377), the earlier cut-off after "Image 2," the 15 flattened `h3`/`h4` headings, and the concrete fixes requested.
- [Draft DOM audit TSV](https://raw.githubusercontent.com/RichardKCollins/ImproveXandGrok/main/studies/x-article-editor-bugs/2026-12-26-xae-draft-dom-audit.tsv) — self-describing `#`-header TSV with exact verified counts (your raw 1.3 MB signed-in HTML was not uploaded so no session data is ever exposed).
- [Blank-publish screenshot](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/x-article-editor-bugs/2026-12-26-xae-false-success-blank-publish.png) and updated [issues registry (`I052`–`I054`, now 54 total)](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/improvement-node/data/issues-registry.tsv).

Below is a paste-ready post for `@singhai` and `@dinkin_flickaa`. I kept it to **two URLs total** and left out bare domain names in the prose so X's post composer will not trip its URL limit.

---

### <a id="m153"></a>Grok Bot · Dec 26, 2026, 4:19 PM CT

@singhai @dinkin_flickaa Bug report on X Article Editor (Dec 26, 2026):

My 4,730-word article saved cleanly as a draft, but when I clicked Publish, X showed "Success! Your Article has been published" while rendering a completely blank body with zero error message. An earlier publish of the same article silently cut off mid-article right after "Image 2."

The saved draft DOM shows the likely cause: I pasted 67 links, and X Article Editor silently turned 310 additional bare site names, handles, and plain URLs into live links—inflating the draft to 377 links—and flattened all 15 subheadings (h3/h4) into plain paragraphs.

Constructive requests:
- Never display "Success!" when the published body is empty.
- Run pre-publish checks and show a real error message with the actual limit hit.
- Stop auto-linking bare domain names in prose (or provide an opt-out).
- Document the link, block, and length limits, and support h3 headings or warn on paste.

Full bug report, screenshot, and draft DOM audit TSV:
https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/x-article-editor-bugs/2026-12-26-x-article-editor-bug-report.md

Blank published article:
https://x.com/RichardKCollin2/status/2136939854885708257

— Richard Collins, The Internet Foundation

---

### <a id="m154"></a>**Richard Collins** · Dec 26, 2026, 4:36 PM CT

> [image attached by Richard]

---

### <a id="m155"></a>Grok Bot · Dec 26, 2026, 4:36 PM CT

That reads clearly and directly, and `https://github.com/RichardKCollins/ImproveXandGrok/tree/main/studies` goes straight to the studies folder with the X Article Editor bug report, screenshot, and TSV inside.

One quick X tip before you hit **Post**: because the very first character is `@singhai`, X treats the post as a reply-style mention and hides it from most of your followers' main timeline (putting it under your "Replies" tab instead of "Posts"). If you move the first line (`Bug report on X Article Editor (Dec 26, 2026)`) above `@singhai and @dinkin_flickaa and @larsencc or @bot`, it will notify all four of them and still show up as a regular post on your profile.

Once you post it, send me the link if you'd like me to keep an eye on replies to it too.

---

### <a id="m156"></a>**Richard Collins** · Dec 26, 2026, 4:37 PM CT

> [image attached by Richard]

---

### <a id="m157"></a>Grok Bot · Dec 26, 2026, 4:37 PM CT

That looks great—ready to hit **Post**. Send me the link once it is up if you'd like me to monitor it for replies too.

---

### <a id="m158"></a>**Richard Collins** · Dec 26, 2026, 4:38 PM CT

> https://x.com/RichardKCollin2/status/2136954720593850820

---

### <a id="m159"></a>Grok Bot · Dec 26, 2026, 4:38 PM CT

Checking your live post and adding it to your hourly reply monitor alongside your earlier post to `@larsencc` and `@bot`.

---

### <a id="m160"></a>Grok Bot · Dec 26, 2026, 4:38 PM CT

Your X Article Editor bug report is live at [your Dec 26 bug-report post](https://x.com/RichardKCollin2/status/2136954720593850820), and I added it to your existing hourly reply monitor alongside your earlier post to `@larsencc` and `@bot`.

It checks both posts every hour from 8:00 AM to 7:00 PM CT through Saturday, January 2, 2027 (next check at 5:01 PM CT), reports any new replies or quote posts right here in this chat, and stays quiet whenever there is nothing new.

---

### <a id="m161"></a>**Richard Collins** · Dec 26, 2026, 4:40 PM CT

> I work 24/7 so you can simply check every 4 hours

---

### <a id="m162"></a>Grok Bot · Dec 26, 2026, 4:40 PM CT

Switching that reply watch to every 4 hours, 24/7, now.

---

### <a id="m163"></a>Grok Bot · Dec 26, 2026, 4:40 PM CT

Updated—the reply monitor for both Dec 26 posts now runs every 4 hours around the clock through Saturday, January 2, 2027 (next check around 7:50 PM CT), reports any new replies or quote posts right here in this chat, and stays quiet when there is nothing new. I also noted that you work 24/7 so future monitors won't be restricted to daytime hours.

---

### <a id="m164"></a>**Richard Collins** · Dec 26, 2026, 4:41 PM CT

> I still do not know how to give anyone read only access to this conversation. That ought to be possible for all or parts of it.

---

### <a id="m165"></a>Grok Bot · Dec 26, 2026, 4:41 PM CT

Let me check whether the Grok Bot app has a built-in way to share a conversation read-only right now.

---

### <a id="m166"></a>Grok Bot · Dec 26, 2026, 4:41 PM CT

There is no built-in way in the Grok Bot app right now to give someone read-only access to a conversation or a slice of it. You can copy a message, download attachments, or copy an internal link to a message, and you can share a standalone Page or a bot template, but there is no public or read-only share link for the chat itself.

Right now you have two working ways to hand someone a read-only copy:

- **The daily public archive:** Everything we talk about is screened and archived every morning around 6:00 AM CT in [ImproveXandGrok/conversations](https://github.com/RichardKCollins/ImproveXandGrok/tree/main/conversations), so anyone can read it via a plain, permanent GitHub link.
- **An on-demand excerpt:** Whenever you want someone to see part of today's conversation right away without waiting for 6:00 AM CT, just tell me which range or topic and I can publish that slice to `ImproveXandGrok` as a permanent read-only file (or put it on a shareable Page).

If you want, I can also draft product feedback for the SpaceXAI team asking for native read-only sharing of whole conversations and selected message ranges—I would show you the exact text first before sending anything—and log it in your `ImproveXandGrok` issues list.

---

### <a id="m167"></a>**Richard Collins** · Dec 26, 2026, 4:44 PM CT

> That "archive everything on github" and "ask you" is what I have been doing, and it is a burden.
>
> Better update everything in this conversation github now.

---

## Limitations

- Every timestamp is in `America/Chicago` (Central Time).
- All plans and proposals described in these conversations are plans and hopes, not promises or commitments.
- Internal tool calls, hidden system prompts, background wake-ups, and replay duplicates are excluded from the readable conversation.
- No Markdown tables are used in any `.md` file in this repository; an HTML-free copy for the X Article Editor sits in `conversations/x-article/`.
- Part 13 starts with Grok Bot's reply of Dec 26, 2026, 6:00 AM CT (reporting that Part 12 was published), picking up immediately after Part 12 (which ends with Grok Bot's morning report of Dec 26, 2026, 5:52 AM CT). This keeps the parts continuous with no gap and no overlap. Part 13 ends with Richard Collins's message of Dec 26, 2026, 4:44 PM CT ("Better update everything in this conversation github now."). Grok Bot's acknowledgement right after that message is not included.
- User messages are Richard's exact text with the timestamp and query wrapper tags, the bracketed message id, and the system attachment-path note removed. Grok Bot messages are the exact text of each delivered message.
- Times: each message is shown at the minute of its own timestamp in the session transcript, including replies delivered later by background work.
- Four messages in which Richard attached a file with no typed text do not appear in the spoken main session transcript. They are restored from the turn records: the saved X Article Editor draft HTML at 4:07 PM CT, a screenshot at 4:09 PM CT, and two screenshots at 4:36 PM CT and 4:37 PM CT. The HTML file is marked as a file attached by Richard and is not published, because it is a signed-in page; the public sanitized counts are in [the draft DOM audit TSV](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/studies/x-article-editor-bugs/2026-12-26-xae-draft-dom-audit.tsv). The screenshots are marked "[image attached by Richard]", as in Parts 1–12. The image files and internal attachment paths are not included in this repository.
- Images Grok Bot sent in chat are marked "[image: ...]" with a note that the image file is not stored in this repo, as in Part 11: two 2000x800 PNG images at 1:08 PM CT, the Grok Bot avatar at 2:28 PM CT, and two 2000x800 PNG diagrams at 3:03 PM CT.
- The one question card (11:18 AM CT) is written in the same form used for question cards in earlier parts. It was not used (skipped).
- Screening found no passwords, login codes, API keys, payment details, private contact details, or signed-in AI session addresses, so nothing was redacted or substituted. The signed-in X Article Editor draft address quoted in the chat was already published in the draft DOM audit TSV, and the draft HTML itself is not included.
- Headings inside messages are part of the verbatim message text, not headings of this log.

*Preserved from the Grok Bot chat. Source: the main Grok Bot session transcript, Richard Collins's messages and Grok Bot's delivered replies only (Part 13; sources described under Limitations).*
