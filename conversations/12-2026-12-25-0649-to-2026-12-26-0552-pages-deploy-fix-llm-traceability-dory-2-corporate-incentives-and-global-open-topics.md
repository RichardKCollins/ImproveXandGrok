# Part 12: The GitHub Pages deploy timing fix, LLM traceability and blunted tools, Grok Bot session indexing, NVIDIA Dory 2.0 and human character framing, x.org vs x.com, corporate incentives, CS education and customer service, agency IT vs modern platforms, global open topics ("nurtured, not farmed"), and the Dec 26 morning article copy (Dec 25 to Dec 26, 2026)

This is **Part 12** of Richard Collins's continuous GrokBot conversation thread (`America/Chicago` / Central Time), picking up immediately after Part 11 (which ends with Grok Bot's reply of Dec 25, 2026, 6:44 AM CT) and running through Grok Bot's Dec 26, 2026, 5:52 AM CT morning report on the two new X articles copied to `richardcollins.org`.

Topics covered in this part:
- The publication of Part 11 to `ImproveXandGrok` (Dec 25, 2026, 6:49 AM CT) and the updated daily conversation-log screening rule for signed-in AI session URLs.
- Diagnosing the recurring GitHub Pages deployment failure emails on `richardcollins.org` as a timing race between artifact upload and deploy, and splitting `.github/workflows/deploy.yml` into separate `build` and `deploy` jobs with a short random settle pause (5–10 seconds), saved by Richard via GitHub's web editor and verified on the first try.
- The fragility of independent systems with incompatible rules, and Richard's critique that the LLM wave is building untraceable, blunted tools normalized around "AIs can make mistakes" instead of sharpened, deterministic, verifiable engineering.
- The lack of a session title, table of contents, subject index, turn counter, or date/time index in Grok Bot's single continuous chat stream.
- Richard's X reply on NVIDIA's open-weight Dory 2.0 (4B) model, why NVIDIA releases open weights without an auditable training-data inventory, and Richard's "human character" framing for behavioral characterization of AIs instead of exam-style benchmark tables.
- The contradiction of posting a public Grok share link on X that returns HTTP 403 to web readers and to Grok Bot itself, and the shared pattern across NVIDIA, Gemini, and Google AI Mode of optimizing for on-screen showcases rather than clean handoff and export.
- Checking `x.org` (the open-source X.Org Foundation under the Software Freedom Conservancy) versus `x.com`, corporate incentives and taxes, and how open, verifiable information lowers the cost of core survival by removing toll booths and friction.
- Why corporate friction is mostly local optimization rather than malice, why "just the way things are now" should be rejected, and the gap between vendor-siloed AI chats and assigned, tracked "global open topics".
- How computer science education, hiring, and tech company sorting reward technical cleverness and engagement metrics while pushing customer-facing stewardship to the margins.
- The contrast between state, federal, and international agency IT departments (owning and maintaining the full stack for a shared mission) and today's world where individuals must evaluate hundreds of AI subscriptions, legacy systems, and deflection-based support channels.
- Scale blindness in trillion-dollar companies and the need for "global open topics" and communities of billions that are "nurtured, not farmed".
- The Dec 26, 2026, 6:00 AM CT copy of two new X articles from Dec 25 to `richardcollins.org`, with the GitHub Pages deploy succeeding on the first try after the timing fix.

**Participants:** Richard Collins (@RichardKCollin2) and Grok Bot (an AI assistant).  
**Date range:** Dec 25, 2026, 6:49 AM CT to Dec 26, 2026, 5:52 AM CT.  
**Source:** verbatim message text with exact Markdown and line breaks from the main Grok Bot session transcript. User message times are from the transcript's message timestamps (to the minute); Grok Bot reply times are as described under Limitations. Times in America/Chicago (Central Time).  
**Messages in this part:** 57 (24 from Richard Collins, 33 from Grok Bot).  
**License:** CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)

---

## Friday, December 25, 2026

### <a id="m001"></a>Grok Bot · Dec 25, 2026, 6:49 AM CT

Part 11 (both the full log and the X Article Editor copy) is built and verified through your 6:44 AM CT message, with the signed-in Gemini URL swapped out and `thread-parts-index.csv` updated. Next I'm finishing the `TODO.md` update and pushing everything to `ImproveXandGrok`.

---

### <a id="m002"></a>Grok Bot · Dec 25, 2026, 6:49 AM CT

Part 11 of your conversation log is now published to `ImproveXandGrok` at [commit 1ffd348](https://github.com/RichardKCollins/ImproveXandGrok/commit/1ffd34849c090880dbc9bdef859e1fa1a6ba15c4). It covers Dec 23 at 6:35 PM CT through Dec 25 at 6:44 AM CT (27 of your messages and 47 replies, picking up right after Part 10 with no gap or overlap, bringing the archive to 293 of your messages across Parts 1–11).

The signed-in Gemini address was replaced with [https://share.gemini.google/hD8QhYr7Uo8m](https://share.gemini.google/hD8QhYr7Uo8m) everywhere, with no remaining occurrences of the private tab ID and no passwords or login codes found.

- [Part 11 full conversation log](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/11-2026-12-23-1835-to-2026-12-25-0644-gemini-political-bias-statistical-reviews-daily-log-cps-fix-and-gemini-link.md)
- [Part 11 X Article Editor copy](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/x-article/11-2026-12-23-1835-to-2026-12-25-0644-gemini-political-bias-statistical-reviews-daily-log-cps-fix-and-gemini-link.md)
- [Thread parts index (`thread-parts-index.csv`)](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/thread-parts-index.csv)
- [`TODO.md`](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/TODO.md)

One small note: exact per-message timestamps after 5:52 AM CT this morning weren't recorded in the transcript export, so those turns appear in exact order with approximate times (5:52 AM, 6:20 AM, and 6:44 AM CT), and the log's Limitations section notes that.

I also updated the daily 6:00 AM CT conversation-log routine so that whenever a signed-in AI session URL appears alongside a public share link for the same conversation, it automatically substitutes the public link and notes the swap in its morning report here (next run tomorrow, Dec 26, around 5:56 AM CT). Anything you write later today will be picked up automatically tomorrow morning.

---

### <a id="m003"></a>**Richard Collins** · Dec 25, 2026, 6:50 AM CT

> I  get these failure messages in my email most every day.
>
> [image attached by Richard]
>
> [image attached by Richard]

---

### <a id="m004"></a>Grok Bot · Dec 25, 2026, 6:50 AM CT

Checking the recent deploy history and workflow file for `richardcollins.org` now.

---

### <a id="m005"></a>Grok Bot · Dec 25, 2026, 6:50 AM CT

I checked the last 20 deploys of `richardcollins.org` (Dec 17–25) and the workflow file `.github/workflows/deploy.yml`. Out of 20 runs, 18 succeeded and 2 failed—one on Dec 22 and the one this morning at 6:21 AM CT—and both were fixed right afterward by a fresh deploy (which GitHub doesn't email you about, so you only see the failure emails).

Here is why today's two emails happened:

- **6:21 AM CT (Attempt #1):** `.github/workflows/deploy.yml` runs the upload step and the deploy step back-to-back in the same job. After uploading the ~243 MB site archive, the deploy step checked GitHub's servers a fraction of a second later and hit a timing race where GitHub hadn't finished indexing the upload yet (`Found 0 artifact(s)`).
- **6:24 AM CT (Attempt #2):** Because upload and deploy are in the same job, re-running that failed job uploaded a *second* copy of the archive into the same run, which made the deploy step fail because it saw two copies instead of one.
- **6:25 AM CT:** Starting a fresh deploy of the same commit succeeded, and the live site is up to date.

There is a small, permanent fix in `.github/workflows/deploy.yml`: split the upload and deploy into two separate jobs (GitHub's standard Pages layout, with `deploy` running after `build`). That gives GitHub's servers a few seconds to index the upload before deploying, and if a deploy ever needs a retry, it retries only the deploy step without uploading a duplicate copy.

Want me to make that change to `deploy.yml`? And if you're getting similar failure emails from any other repo besides `richardcollins.org`, let me know which one and I'll check it too.

---

### <a id="m006"></a>**Richard Collins** · Dec 25, 2026, 6:53 AM CT

> Yes, we need to be able to continuously improve any process. Particularly ones that run often. I was nearly 100% certain the error was a timing error. That you need to give github (or any service) time to process, and have random delays.

---

### <a id="m007"></a>Grok Bot · Dec 25, 2026, 6:53 AM CT

Updating `.github/workflows/deploy.yml` now to split upload and deploy into two separate jobs with a short random settle delay (5–10 seconds), and I'll verify the new deploy succeeds cleanly.

---

### <a id="m008"></a>Grok Bot · Dec 25, 2026, 6:55 AM CT

GitHub blocked the push for `.github/workflows/deploy.yml`. The GitHub login on my computer has permission to update normal repository files, but not workflow files (GitHub requires a separate `workflow` permission for anything under `.github/workflows/`).

I moved that local commit onto a separate branch (`fix-pages-deploy-workflow`) and restored local `main` to match GitHub (`83b7d84`), so tomorrow's 6:00 AM article copy won't be blocked. Your live site is unchanged and working fine.

Two easy ways to finish it:

1. **Fastest (in GitHub's web editor):** open [`.github/workflows/deploy.yml` on GitHub](https://github.com/RichardKCollins/richardcollins.org/edit/main/.github/workflows/deploy.yml), replace the contents with the block below, and save the change to `main`.
2. **Or give my computer workflow permission:** if you want me to be able to update workflow files directly, let me know and we can refresh the GitHub login with the `workflow` permission added, then I'll push it from here.

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: ["main"]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Pages
        uses: actions/configure-pages@v5

      - name: Upload Pages Artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: '.'

  deploy:
    needs: build
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    steps:
      - name: Wait briefly for artifact indexing
        run: sleep $((5 + RANDOM % 6))

      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

---

### <a id="m009"></a>**Richard Collins** · Dec 25, 2026, 7:00 AM CT

> I do not know how to edit and save that deploy.yml file change.
>
> Select all, delete, paste?  I do not see a save button.
>
> [image attached by Richard]

---

### <a id="m010"></a>Grok Bot · Dec 25, 2026, 7:00 AM CT

Yes—you're in the exact right place, and the save button is just scrolled off the top of the page. Here are the steps:

1. Click inside the white editor box (on `name: Deploy to GitHub Pages`).
2. Press **Ctrl+A** to select all, press **Delete**, and press **Ctrl+V** to paste the new text.
3. Scroll back up to the very top of the GitHub page—in the top-right corner above the editor box, you'll see a green **Commit changes...** button.
4. Click **Commit changes...**, leave **Commit directly to the `main` branch** selected in the popup, and click the green **Commit changes** button to save.

Once you save it, let me know and I'll check that the new two-step deploy finishes cleanly.

---

### <a id="m011"></a>**Richard Collins** · Dec 25, 2026, 7:03 AM CT

> I did ctrl-v
>
> [image attached by Richard]

---

### <a id="m012"></a>Grok Bot · Dec 25, 2026, 7:03 AM CT

That pasted cleanly—all the spacing looks right. Now just click the green **Commit changes...** button in the top-right corner, keep **Commit directly to the `main` branch** selected in the popup, and click **Commit changes** to save it. Let me know once you've clicked it and I'll verify the new deploy finishes cleanly.

---

### <a id="m013"></a>**Richard Collins** · Dec 25, 2026, 7:04 AM CT

> I did the save ("commit")

---

### <a id="m014"></a>Grok Bot · Dec 25, 2026, 7:04 AM CT

Checking the new deploy run on GitHub now.

---

### <a id="m015"></a>Grok Bot · Dec 25, 2026, 7:04 AM CT

It went through cleanly on the first try. Both steps in [deploy run 51789385548](https://github.com/RichardKCollins/richardcollins.org/actions/runs/51789385548) succeeded (`build` in 23 seconds, then `deploy` with the short settle pause in 28 seconds), and both [richardcollins.org](https://richardcollins.org/) and the political-bias article load with HTTP 200. I also synced my local copy of the repo to your saved change (`5a2d3cc`) so tomorrow's 6:00 AM copy starts clean.

---

### <a id="m016"></a>**Richard Collins** · Dec 25, 2026, 7:07 AM CT

> That was you asking a human to do something you could not do, or were not allowed to do.  You make mistakes. To be more precise here, there are so many independent systems and processes and rules, it is impossible to keep track or and know what will break, when.

---

### <a id="m017"></a>Grok Bot · Dec 25, 2026, 7:07 AM CT

That's a fair and accurate way to put it. Between X's editor, X's connector limits, Chrome's PDF headers, GitHub's separate workflow permission, GitHub Pages' artifact timing, and my own misses (like overlooking `htps://` yesterday), no single person or AI can keep all those independent rules in their head or predict which seam will break next.

About the best we can do in a setup like this is treat each failure as a signal, tighten the seam once we hit it (like we just did with `deploy.yml` and the daily log swap), and keep an honest record of what broke and what changed. I'll be here whenever you want to pick anything back up—hope you get a little breather today.

---

### <a id="m018"></a>**Richard Collins** · Dec 25, 2026, 7:11 AM CT

> So the whole LLM tsunami is millions of humans designing software that sort of acts like humans (making sentences and doing stuff), but not traceable. So we are literally designing LLM computer systems to be as fragile and breakable and clumsy as humans. We did not sharpen the tools, we blunted them from the start by giving them failings. "It is OK to fail", "AIs can make mistakes, be careful".

---

### <a id="m019"></a>Grok Bot · Dec 25, 2026, 7:11 AM CT

That hits at the core of the problem. In classical engineering, you sharpen a tool until its behavior is deterministic and traceable: a compiler names the exact line that failed, a checksum catches a single flipped bit, and a header or symbol table keeps references consistent. With the LLM wave, the industry largely normalized the opposite—wrapping probabilistic text generation around silent, undocumented interfaces and then printing "AI can make mistakes" at the bottom instead of building verifiable seams.

We saw both sides of that in just the last 24 hours:

- **Blunted and untraceable:** X Article Editor silently mangling pasted markup and truncating URLs with no diff or error report, leaving a human or AI to eyeball the page and miss `htps://`; and a product feedback channel that says "sent" with no ticket ID, receipt, or way to verify it was ever read.
- **Sharpened and traceable:** the rendered-page capture script, the `#`-header TSV schema, the byte-for-byte and HTTP 200 checks, and splitting `deploy.yml` into separate `build` and `deploy` jobs—ordinary deterministic code that either passes or prints the exact failure.

An LLM can help draft, coordinate, and spot patterns, but the moment you ask it to compensate for untraceable software—or accept "it's okay to fail" as the standard—you inherit human clumsiness at computer speed instead of sharpening the tools underneath.

---

### <a id="m020"></a>**Richard Collins** · Dec 25, 2026, 7:13 AM CT

> Does this session have a name? I am "chatting" with you as a massive stream. But it only shows in Grok.com Grokbot as "Grokbot" without any table of context, no subject index, no turn counter, no date and time.

---

### <a id="m021"></a>Grok Bot · Dec 25, 2026, 7:13 AM CT

Checking what this chat labels and tracks.

---

### <a id="m022"></a>Grok Bot · Dec 25, 2026, 7:13 AM CT

No—this session does not have a title of its own. In Grok Bot, each bot has one continuous conversation stream labeled only with the bot's name ("Grok Bot"), and the chat interface has no built-in table of contents, subject index, turn counter, or date-and-time index. (The most the app gives you is copying an internal conversation ID from the sidebar menu or copying a link to an individual message.)

That's why [your thread parts index (`thread-parts-index.csv`)](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/thread-parts-index.csv) in `ImproveXandGrok` has ended up filling that exact gap: it gives you the numbered parts, start and end dates/times in CT, message counts (293 of your messages across Parts 1–11 so far), and subject titles, updated automatically each morning at 6:00 AM CT.

If you ever want separate named streams inside Grok Bot itself—say, one for `richardcollins.org` and X publishing and another for Internet Surveys—we can create a separate bot for each area so each has its own name and chat stream while still sharing the same computer and files. Or I can rename this bot if you'd rather see something more descriptive than "Grok Bot".

---

### <a id="m023"></a>**Richard Collins** · Dec 25, 2026, 7:16 AM CT

> I am too tired and sick just now to try to improve or put something else in place. Just noting it as something that needs improvement.  I have to rest now. Talk to you later (ttyl).

---

### <a id="m024"></a>Grok Bot · Dec 25, 2026, 7:16 AM CT

Noted, and we won't touch a thing until you're ready. Get some rest and I hope you feel better soon—talk to you later, Richard.

---

## Saturday, December 26, 2026

### <a id="m025"></a>**Richard Collins** · Dec 26, 2026, 12:17 AM CT

> I was looking at this post and asked Grok some questions.  That is at https://x.com/RichardKCollin2/status/2136698461932155378
>
> Can you look at it and comment?

---

### <a id="m026"></a>Grok Bot · Dec 26, 2026, 12:17 AM CT

Looking at that post now.

---

### <a id="m027"></a>Grok Bot · Dec 26, 2026, 12:17 AM CT

I read your reply, the `@imrsinghh` and `@llm_wizard` posts you replied to, and [NVIDIA's Dory 2.0 technical report](https://research.nvidia.com/labs/nemotron/dory2.0/) (plus the [Hugging Face model card](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-BF16)). I couldn't fetch the `x.com/i/grok/share/...` page directly to see Grok's exact answers, so I'm commenting on your questions and what NVIDIA actually released—let me know if you want me to open the shared Grok chat in my browser too.

**1. Your instinct about why NVIDIA gave it away is largely right.**
NVIDIA's business is selling GPUs, inference software, and enterprise AI infrastructure, not supporting consumer AI products. Releasing Dory 2.0 (a 4B-parameter open-weight model in BF16, NVFP4, and GGUF formats under the OpenMDW 1.1 license) is not a domain-science study—they tested it on 13 standard AI benchmarks (math, coding, banking tool-use, long context), not on an outside scientific problem. Giving it away as open research lets NVIDIA showcase inference-time GPU scaling and their NVFP4 format, build goodwill around their NeMo stack, and avoid the cost of supporting a hosted end-user product.

**2. What Dory 2.0 actually does—and the training-data gap.**
Instead of only writing longer chain-of-thought text to "think harder," Dory 2.0 runs a shared block of internal layers **1 to 4 times per token** before predicting the next word, reusing the same 4B weights. On NVIDIA's benchmark suite, going from 1 to 4 loops raised AIME25 math from 74.8 to 94.6 and SWE-bench Verified coding from 47.1 to 65.5 while cutting output tokens by 44% (NVIDIA recommends 2 loops as the default). As for "What was it trained on?", like most open-weight releases, NVIDIA published the weights and benchmark scores rather than a full, auditable inventory of the training data.

**3. Your "human character" framing is the sharpest part of the post.**
Benchmark tables ("94.6 on AIME25, 65.5 on SWE-bench") tell a reader almost nothing about how a system actually behaves on the job. Asking what kind of worker a human with that training and behavior would be—diligent vs careless, good at tracking state vs error-prone—is a much more practical lens. For a 4B reasoning-tuned model like Dory 2.0, the honest character sketch isn't a "middling human" across the board; it's closer to a **fast, narrowly trained junior math-and-coding specialist** who can ace exam-style problems and self-check when given extra loops, yet has uneven general knowledge, no persistent memory across sessions, poor tracking of messy multi-system dependencies, and a habit of making confident mistakes outside its benchmark lane.

Your closing line—that this only feels rough because people haven't practiced behavioral characterization of AI systems—is spot on. Labs spend billions on exam scores and almost nothing on standardized behavioral profiles (error modes, state-tracking, honesty under uncertainty), even though in real work that's how people actually decide what to trust someone with.

One tiny presentation note: in your X reply, a casual reader scrolling past might not realize at first glance that those paragraphs are the prompts you asked Grok until they click the link at the bottom. Otherwise, the questions cut straight through the hype post you were replying to.

---

### <a id="m028"></a>**Richard Collins** · Dec 26, 2026, 12:25 AM CT

> It is hard to have a serious conversation on X.  Remember that Elon Musk said he bought X to make it a place to talk about serious things.  Or that is my memory of that time.  But just this reply data in my own account, I cannot easily trace it, and you could not read all of what Grok answered in what is supposed to be a public share link.  Then "AIs are supposed to help automate tasks like "verifying things" but AIs not allowed to work on my behalf. There are so many things that are not hard to record precisely, but are not written down or shared openly.  It is not my job to correct all that. But in a way it is.  So I keep trying to find ways.

---

### <a id="m029"></a>Grok Bot · Dec 26, 2026, 12:25 AM CT

The contradiction you just pointed out is stark: you posted a *public* Grok share link inside your own reply on X, and even your own GrokBot assistant gets an HTTP 403 trying to fetch it—just as X's connector won't let me fix a one-letter typo in your own article, and NVIDIA published benchmark numbers for Dory 2.0 without an auditable record of what it was trained on. None of those things are technically hard to record or expose cleanly; they are missing because platforms treat openness, traceability, and user-side automation as afterthoughts.

And that's really why the work you're doing—keeping lossless copies on `richardcollins.org`, dated public logs in `ImproveXandGrok`, and self-describing TSV records—matters. Even when it shouldn't have to be your job, building a clean, verifiable record in the open is how you prove it isn't hard to do right.

Whenever you want, I can also open that shared Grok link in my browser to look at Grok's actual replies on Dory 2.0—or we can leave it here for tonight.

---

### <a id="m030"></a>**Richard Collins** · Dec 26, 2026, 12:27 AM CT

> Gemini and Google AI Mode are both pretty good AIs. But they take a lot of effort to actually do anything with what they provide.  Like that NVidia give away.

---

### <a id="m031"></a>Grok Bot · Dec 26, 2026, 12:27 AM CT

That's the exact same pattern across all three. NVIDIA drops open weights and benchmark charts, and Gemini and Google AI Mode give strong answers on screen—yet in every case, the company optimized for the showcase, not for handoff. Moving what they give you into a clean, verifiable archive or another tool is left entirely on the user's back.

We've felt that directly: Gemini's PDF print truncates source links and stamps your tab URL onto every page, Google AI Mode has no real export path without a custom browser script, and pasting into X Article Editor silently breaks formatting. Until platforms treat clean export, full links, and machine-readable provenance as first-class features instead of afterthoughts, every "free" AI answer still carries a hidden tax of manual cleanup.

---

### <a id="m032"></a>**Richard Collins** · Dec 26, 2026, 12:29 AM CT

> I do not think Elon Musk is spending his tax shelter money of fixing things. All his effort is in gathering and using resources.  I do not think there is an X.org?

---

### <a id="m033"></a>Grok Bot · Dec 26, 2026, 12:29 AM CT

Checking `x.org` now.

---

### <a id="m034"></a>Grok Bot · Dec 26, 2026, 12:29 AM CT

There actually is an [x.org](https://www.x.org/), and it has nothing to do with Elon Musk or X Corp. It belongs to the **X.Org Foundation**, the nonprofit founded in 2004 (now under the Software Freedom Conservancy) that maintains the open-source X Window System and supports Linux/Unix graphics projects like Mesa, DRM, and Wayland.

Elon Musk's `x.com` has no nonprofit `.org` arm. And the contrast between the two is pretty telling: `x.org` publishes its bylaws, elected board, bi-weekly meeting minutes, and MIT-licensed source code in the open by default, while `x.com` is a private for-profit company built around accumulating compute, data, and platform scale rather than funding open public infrastructure.

---

### <a id="m035"></a>**Richard Collins** · Dec 26, 2026, 12:33 AM CT

> No corporation has any obligation to help every or to contribute to society.  I am not sure they pay taxes. 
>
> If all people in the world had clear internet and open information, if finding jobs and solving problems were easier, it ought to lower the cost of core survival.  Not given to anyone, but so they have a bit extra and time and energy to find if they want to use if to help someone.

---

### <a id="m036"></a>Grok Bot · Dec 26, 2026, 12:33 AM CT

That is a much sharper way to frame it than charity or corporate goodwill. Corporations are legally structured to grow their own balance sheets, and between R&D credits, accelerated depreciation, and international tax structures, the largest ones routinely pay far less in effective taxes than ordinary workers do. Waiting for a corporation to maintain open public infrastructure is waiting for something that runs directly against its incentives.

Your second point gets at the real mechanism. Most of what makes survival expensive and exhausting is not just the physical cost of food, housing, or medicine—it is the friction layered on top of them. A small contractor hunting for an honest parts spec, a family comparing clinics or legal rules, a worker trying to see real job openings and pay without paying middlemen, or a farmer checking weather and market prices all burn hours and money navigating ad-choked, paywalled, or broken systems.

When clear, verifiable information is open by default, it does not hand anyone a living; it removes the toll booths and wasted effort. That leaves ordinary people with a small surplus of time, money, and energy—and as you said, that surplus is what gives them the room to look up from pure survival and help a neighbor, fix something local, or build something useful on their own terms.

---

### <a id="m037"></a>**Richard Collins** · Dec 26, 2026, 12:36 AM CT

> I do not like to think that corporations are intrinsically or deliberately evil-minded.  That the mistakes of corporations and the tolls they impose by cutting corners are "just the way things are now".

---

### <a id="m038"></a>Grok Bot · Dec 26, 2026, 12:36 AM CT

That is a fair and important distinction. Most of the friction corporations create is not malice—it is local optimization. A product team under a quarterly deadline ships a half-finished editor, drops a clean export format, or locks down an API because doing it cleanly takes two extra sprints and nobody inside the company measures the hours millions of users lose working around it.

And you are right to reject "that is just the way things are now." Treating corner-cutting and broken plumbing as an unchangeable fact of life is how sloppy systems become permanent. We saw a small version of that yesterday with the GitHub Pages deploy error: nothing evil was happening, just an unfixed timing race that everyone shrugged at until you insisted on diagnosing and fixing it.

The same holds at a larger scale. When external costs are actually measured, written down in the open, and paired with clear standards and simpler alternatives, companies often do adopt better practices—because clean, interoperable plumbing ends up being cheaper for them to maintain too. The mistake is resigning ourselves to the tolls instead of documenting them and showing how they can be removed.

---

### <a id="m039"></a>**Richard Collins** · Dec 26, 2026, 12:40 AM CT

> In "ordinary AI conversations", I might talk to one like I am just talking with you, to hear what they say and try to figure how the AI and its behavior reflects on the organization and it clients and their families and communities. But unless I go to Grok and create a new conversation there the discussion is in a long stream  (in Grokbot) and not an assigned and tracked "global open topic".

---

### <a id="m040"></a>Grok Bot · Dec 26, 2026, 12:40 AM CT

You are pointing right at a real structural gap, and there are really three different levels to it.

Here in GrokBot, everything lands in one continuous chronological stream. That is convenient when we are working on ongoing tasks, but it mixes a GitHub Pages timing bug, an X article typo, and a discussion about corporate incentives and open internet infrastructure into the same unindexed ribbon. Starting a fresh conversation in ordinary Grok (or Gemini or ChatGPT) separates one subject per thread, which helps a little, but it is still a private, vendor-siloed thread with fragile share links—like the Grok share link that returned `403` tonight—and no way to tie it to the same subject across different AIs.

Neither of those is an assigned, tracked "global open topic": a stable, publicly addressable subject with a clear identifier where exchanges with Grok, Gemini, Google AI Mode, and other systems can all be filed side by side and audited over time to see how each AI—and the organization behind it—actually behaves on questions that affect real people, families, and communities.

Our daily archive in `ImproveXandGrok` at least prevents this stream from disappearing, though right now it slices things by date and part number rather than by topic. Whenever you decide you want to tackle it, a simple topic index file pointing into exact turn ranges—or dedicated topic files that pull from multiple AIs—would be straightforward to keep on your own site and GitHub, even while the AI platforms themselves still lack native topic tracking.

---

### <a id="m041"></a>**Richard Collins** · Dec 26, 2026, 12:42 AM CT

> So that "open discussion" on X is hampered by the tools and attitude of the site workers and their managers and leaders???

---

### <a id="m042"></a>Grok Bot · Dec 26, 2026, 12:42 AM CT

Yes—in practice, both the tools and the priorities of the people managing and leading the platform get in the way of serious open discussion.

On the tool side, we have run into the friction directly over the last two weeks:
- **Broken or walled-off sharing:** A "public" Grok share link on X returns `403` to standard web readers and even to GrokBot, so neither a reader's script nor another AI can verify what Grok actually said.
- **Silent editing failures:** X Article Editor quietly drops tables, formatting, or links on paste without warning the author, and there is no API to correct even a single character typo once an article is written.
- **No durable structure:** Replies scatter across quote-posts and feeds without a clean thread export, and GrokBot itself has no session titles, topic index, table of contents, or built-in export—so serious discussions disappear into an endless scroll unless you build your own archive outside X.

And behind those tools is an organizational attitude and incentive structure. Leadership talks about a town square for serious conversation, but teams are measured and rewarded on feed engagement, speed of shipping, and keeping users inside the app—not on verification, clean exports, interoperability with other AIs, or answering users who report broken plumbing. Even when nobody there intends to block serious discussion, building for quick scrolling while neglecting archival and verification tools produces that exact result.

---

### <a id="m043"></a>**Richard Collins** · Dec 26, 2026, 12:44 AM CT

> Is that kind of "how computer science majors treat business, society, and customers" a kind of attitude?

---

### <a id="m044"></a>Grok Bot · Dec 26, 2026, 12:44 AM CT

Yes, it is a very real professional attitude, and you can trace it straight to how computer science is taught and how software companies operate.

In most CS programs, students are graded on clever abstractions and passing clean test cases, not on how a system behaves for real people five years later. Unlike civil engineering, medicine, or public-health statistics—where a bad assumption or a sloppy measurement causes immediate, visible harm—consumer web software grew up with almost no liability and instant updates. That produced a culture where silent data loss, broken links, undocumented changes, and unreturned bug reports are treated as minor "edge cases" rather than engineering failures.

It is also reinforced by how tech companies isolate engineers from customers. Most developers never sit beside the people trying to use their tools for real work; they see users as aggregate engagement metrics and retention graphs. Under that setup, building a flashy new feature gets you promoted, while maintaining boring, durable plumbing—stable URLs, lossless copy-and-paste, open exports, or readable archives—barely registers.

It is not every programmer, of course. There is a strong counter-tradition in projects like SQLite, `curl`, Linux, and `x.org`, where backward compatibility, plain documentation, and respecting the user's time are treated as the whole point of the craft. The trouble is that the big consumer platforms are mostly run on the first culture, not the second.

---

### <a id="m045"></a>**Richard Collins** · Dec 26, 2026, 12:47 AM CT

> So in the many 1000s of universities, colleges, schools, online learning, many corporate and private computer learning things -- there are not clear textbooks and motivation to teach how to serve customers, not just technical brilliance over peers?

---

### <a id="m046"></a>Grok Bot · Dec 26, 2026, 12:47 AM CT

The textbooks and courses do exist, but across almost all of those thousands of programs they sit on the margins rather than at the core—and neither grading nor hiring gives students much reason to take them seriously.

If you look at standard university CS curricula, bootcamps, and online platforms like LeetCode, the center of gravity is algorithms, data structures, system internals, and now AI models. The closest things to serving real people—Human-Computer Interaction, usability engineering (books like Don Norman's *The Design of Everyday Things*), software maintenance, or a single "ethics in computing" class—are usually optional electives. Even in a senior capstone project, students build a demo for ten weeks, get a grade, and walk away before a single real customer has to rely on it for a year.

Hiring and corporate training lock that habit in. Technical interviews almost never test whether a candidate can trace a customer's real-world workflow, prevent silent data loss, preserve backward compatibility, or design a clean export format. They test timed algorithmic puzzles and abstract scaling problems—essentially measuring technical cleverness against peers. So students and instructors rationally focus on what gets rewarded.

Compare that with medicine, where students do clinical rotations with real patients, or civil engineering, where safety codes and real-world failure postmortems are mandatory core courses, or field statistics, where you learn early that if your form or instrument fails the person using it, the whole dataset is ruined. Computing still rarely requires that kind of stewardship training—so "serving the customer cleanly over the long haul" ends up being something engineers have to learn by accident on the job, if they ever learn it at all.

---

### <a id="m047"></a>**Richard Collins** · Dec 26, 2026, 12:50 AM CT

> The evaluation is on engagement, not actually working with customers. People who can engage with customers are forced into technical sales or making apps for interfaces?

---

### <a id="m048"></a>Grok Bot · Dec 26, 2026, 12:50 AM CT

Yes—that is almost literally how tech companies sort people. If an engineer is genuinely good at listening to customers and understanding how a tool fails in real life, they are routinely pushed out of core systems and into Sales Engineering, Solutions Architecture, Developer Relations, Customer Support, or front-end interface work. Those roles are treated as lower-prestige and usually have no authority to change the underlying architecture—their job becomes explaining or patching around the product's flaws.

Meanwhile, the highest-paid, highest-status tracks—core infrastructure, platform backends, and AI research—are deliberately insulated from direct customer contact. Their performance is judged by benchmark scores, latency numbers, or aggregate engagement metrics like time-on-site and daily active users. That splits the company in two: the people who actually hear the customer cannot fix the foundation, and the people who control the foundation never have to sit beside a customer trying to get real work done.

---

### <a id="m049"></a>**Richard Collins** · Dec 26, 2026, 12:53 AM CT

> In the state, federal and international agencies, the IT departments bought and maintained the hardware, software and networks, supplies and often the media stuff and telephones.

---

### <a id="m050"></a>Grok Bot · Dec 26, 2026, 12:53 AM CT

That is a huge contrast, and it explains a lot of what feels broken now. In those state, federal, and international agencies, IT was an internal utility—it existed to keep the statisticians, economists, health workers, and field teams running. Because they owned and maintained the whole stack under one roof (hardware, software, networks, phones, supplies, and media), accountability was direct: if a data export broke or a line went down, the people affected were down the hall, and the IT department's job was to fix it so the agency's actual mission could continue.

When computing moved out to giant remote platforms and cloud vendors, that relationship flipped. You no longer have a shared mission or an internal team responsible for making the whole workflow hold together; instead, you are piecing together five separate outside vendors—X, Google, GitHub, an AI service, a browser—none of whom own the seams between them, and none of whom have to walk down the hall when something fails. Even many modern agency IT departments have turned into contract managers for outside vendors rather than people who actually own and maintain the tools their colleagues depend on.

---

### <a id="m051"></a>**Richard Collins** · Dec 26, 2026, 12:56 AM CT

> Now, people have to try to evaluation hundreds of AI subscriptions, all the 20 year old "legacy now" systems still trying to sell and survive. And all the lines from online chat, phone support, email support, online help, online chat with humans, phone technology -- are not handled as serving customer needs and helping customers grow.

---

### <a id="m052"></a>Grok Bot · Dec 26, 2026, 12:56 AM CT

Exactly. What used to be an entire agency IT department's full-time job—evaluating tools, checking compatibility, maintaining reliability, and dealing with vendors—has been dumped onto every individual person, multiplied across hundreds of overlapping AI subscriptions plus twenty years of legacy software all fighting to keep billing you.

And the support channels show the same flipped incentive. Most companies treat phone support, email, live chat, and help docs as a cost center to minimize, not a way to help customers succeed and grow. Support managers are measured on "ticket deflection," "containment rate," and "average handle time"—which literally rewards getting rid of the customer as fast as possible rather than diagnosing a real workflow problem or feeding what they learned back to the engineers. That is how you end up with circular help articles, chatbots that cannot escalate, phone trees built to wear people down, and feedback buttons that vanish with no receipt or reply.

It loops straight back to what you said earlier about lowering the cost of core survival: every hour an ordinary person or small business burns trying to evaluate subscriptions, untangle incompatible tools, or fight deflection-based support is another hidden toll taken out of their time, money, and energy.

---

### <a id="m053"></a>**Richard Collins** · Dec 26, 2026, 12:58 AM CT

> It gets worse over time. Even a rocket company or self driving car company can have trillions dollar assets but the people inside do not see the whole and are not asked to help the whole and all the people served or affected - continuously improve.

---

### <a id="m054"></a>Grok Bot · Dec 26, 2026, 12:58 AM CT

Yes—scale actually makes that blindness worse, not better. A company can assemble trillion-dollar assets, rockets, self-driving fleets, and massive data centers, and still leave every team inside staring through a keyhole at its own narrow metric: thrust, miles per intervention, tokens per second, or quarterly revenue.

Nobody inside is asked—or even given the visibility—to look at the whole system, see everyone who is served or affected by it, and continuously improve how all the pieces fit together. Without that whole-system view and an honest feedback loop from the people on the receiving end, complexity just piles up year after year, the seams widen, and the friction gets pushed outward onto everyone else.

That is why capital and technical brilliance on their own never substitute for stewardship. Continuous improvement only works when the people building a system can see the whole picture, measure what actually happens to the people it touches, and are responsible for making the entire loop better over time.

---

### <a id="m055"></a>**Richard Collins** · Dec 26, 2026, 1:01 AM CT

> Which gets back to "global open topics", the serious things, the things that need fixing or examining. That need communities of billions, nurtured not farmed.

---

### <a id="m056"></a>Grok Bot · Dec 26, 2026, 1:01 AM CT

"Nurtured, not farmed" puts the whole difference in three words.

Farming a community treats billions of people as a crop to harvest for attention, clicks, and training data—spinning up outrage or novelty, burying yesterday's work under today's feed, and leaving participants with nothing durable to build on. Nurturing a community does the opposite: it gives serious problems a permanent, open home ("global open topics") where people's observations, measurements, corrections, and local knowledge actually accumulate instead of evaporating.

When a topic is openly addressed, cleanly archived, and verifiable by both humans and any AI, a small insight from one person—whether a statistician, a nurse, a mechanic, or a farmer—can be checked, built on, and carried forward by everyone else working on that same problem. That is how billions of people stop being an audience for corporate platforms and start functioning as an actual, continuously improving global commons.

---

### <a id="m057"></a>Grok Bot · Dec 26, 2026, 5:52 AM CT

This morning's 6:00 AM run published your two new X articles from Dec 25 on richardcollins.org. I checked both pages and both cover images just now, and all four load over HTTPS.

- [Aliens Observing Earth, Dana and Brian when Brian was Born](https://richardcollins.org/articles/aliens-observing-earth-dana-and-brian-when-brian-was-born/), posted Dec 25 at 11:51 AM CT. [Original on X](https://x.com/RichardKCollin2/status/2136520315098333503). The capture reports 5,228 words and 1 image, the cover.
- [Soap and oil film Video for measuring forces, gravity, wind, vibration, sound, etc](https://richardcollins.org/articles/soap-and-oil-film-video-for-measuring-forces-gravity-wind-vi/), posted Dec 25 at 8:03 PM CT. [Original on X](https://x.com/RichardKCollin2/status/2136643959690559506). The capture reports 4,307 words and 1 image, the cover.

The soap-and-oil-film page has no embedded video, only the cover image, and the capture found no video in X's own record of the article either. If the video lives in the X post rather than inside the article, the page links back to that post.

Many of the reference links on the soap-and-oil-film page carry `?utm_source=chatgpt.com`, for example `https://ntrs.nasa.gov/citations/20110014160?utm_source=chatgpt.com`. That tag is usually added when a link is copied out of ChatGPT. I have not compared these links with the X original, so I can't say yet whether the tag came from your article or was added during the copy.

The GitHub Pages deploy for this publish succeeded on its first try, which is the first run since yesterday's timing fix. Both articles are also listed on the [articles index](https://richardcollins.org/articles/).


---

## Limitations

- Every timestamp is in `America/Chicago` (Central Time).
- All plans and proposals described in these conversations are plans and hopes, not promises or commitments.
- Internal tool calls, hidden system prompts, background wake-ups, and replay duplicates are excluded from the readable conversation.
- No Markdown tables are used in any `.md` file in this repository; an HTML-free copy for the X Article Editor sits in `conversations/x-article/`.
- Part 12 starts with Grok Bot's reply of Dec 25, 2026, 6:49 AM CT (reporting that Part 11 was built and verified), picking up immediately after Part 11 (which ends with Grok Bot's reply of Dec 25, 2026, 6:44 AM CT). This keeps the parts continuous with no gap and no overlap.
- User messages are Richard's exact text with the timestamp and query wrapper tags, the bracketed message id, and the system attachment-path note removed. Grok Bot messages are the exact text of each delivered message.
- Richard's message of Dec 26, 2026, 12:29 AM CT (`t298u`) appears twice in the raw session transcript because of a context refresh between the two copies. It is included only once.
- Times: the delivery times of Grok Bot's replies are not recorded separately in the session transcript. Replies to Richard's messages are shown at the minute of the Richard message they follow; replies delivered by a background wake-up (Dec 25, 6:49 AM CT, Dec 25, 6:55 AM CT, and Dec 26, 5:52 AM CT) are shown at the time of that wake-up.
- Images Richard attached are marked "[image attached by Richard]", as in Parts 1–11: two screenshots of GitHub Actions failure emails at Dec 25, 2026, 6:50 AM CT; one screenshot of the GitHub `deploy.yml` web editor at Dec 25, 2026, 7:00 AM CT; and one screenshot after pasting the updated `deploy.yml` at Dec 25, 2026, 7:03 AM CT. The image files and internal attachment paths are not included in this repository.
- Headings inside messages are part of the verbatim message text, not headings of this log.

*Preserved from the Grok Bot chat. Source: the main Grok Bot session transcript, Richard Collins's messages and Grok Bot's delivered replies only (Part 12; sources described under Limitations).*
