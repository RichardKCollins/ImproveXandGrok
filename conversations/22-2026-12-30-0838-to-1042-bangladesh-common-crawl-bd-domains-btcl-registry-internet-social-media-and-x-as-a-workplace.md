# Part 22: Surveying Bangladesh's .bd domains with Common Crawl, recovering and checking the January table, the BTCL registry, social media, and X and Grok Bot as a workplace and sharing place (Dec 30, 2026)

This is **Part 22** of Richard Collins's continuous GrokBot conversation thread (`America/Chicago` / Central Time), picking up immediately after Part 21 (which ends with Grok Bot's reply of Dec 30, 2026, 8:35 AM CT) and running through Grok Bot's reply of Dec 30, 2026, 10:42 AM CT.

Topics covered in this part:
- Planning a survey of site:bd, Common Crawl coverage, and Richard's preference for regular programs over processing with AI tokens.
- Finding the January ChatGPT conversation and the Models SSD, a failed screenshot upload at 9:10 AM CT (I067), and uploading a file list and the 5.7M table.
- Checking the 49,629-host table against Common Crawl and sending the snapshot zip.
- Richard's views on the Internet, large corporations, SEO, Common Crawl, Wikipedia, online groups, and social media.
- The BTCL registry for .bd and .বাংলা, smaller .bd domains, Bangla names in domains, Richard's Google site: counts for X, Facebook, and YouTube, and X and Grok Bot as a workplace and sharing place.

**Participants:** Richard Collins (@RichardKCollin2) and Grok Bot (an AI assistant).  
**Date range:** Dec 30, 2026, 8:38 AM CT to Dec 30, 2026, 10:42 AM CT.  
**Source:** Richard Collins's messages and Grok Bot's delivered replies from the main Grok Bot chat record. Message times are the chat record's message timestamps, to the minute, in America/Chicago (Central Time).  
**Messages in this part:** 46 (14 from Richard Collins, 32 from Grok Bot).  
**Assets:** [conversations/assets/part-22/](https://github.com/RichardKCollins/ImproveXandGrok/tree/main/conversations/assets/part-22/) and its [manifest](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/assets/part-22/manifest.tsv).  
**Adjacent parts:** [Part 21](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/21-2026-12-30-0606-to-0835-catching-up-article-licenses-incremental-x-backups-usage-and-weekly-reply-checks.md) · [Part 23](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/23-2026-12-31-0306-to-0405-saving-complete-chatgpt-conversations-open-ai-conversation-archive-project-and-failed-exports.md)  
**License:** CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)

---

## Wednesday, December 30, 2026

### <a id="m001"></a>**Richard Collins** · Dec 30, 2026, 8:38 AM CT

> You did a lot on Bangla. I was thinking you could think how to survey ( site:bd ) which has 68.7 Million entries on Google Search. Not sure if Common Crawl even looks at Bangladesh, or languages.

---

### <a id="m002"></a>Grok Bot · Dec 30, 2026, 8:38 AM CT

Common Crawl does cover Bangladesh and Bangla. I'll pull up what we found earlier and think through a survey plan.

---

### <a id="m003"></a>Grok Bot · Dec 30, 2026, 8:38 AM CT

Common Crawl covers both, though much more thinly than Google. When I checked on December 14, its November 2026 crawl had about 2.21 billion pages in all:

1. About 2.65 million were in Bangla, 0.12% of the crawl and 39th among languages. Common Crawl labels each page's language automatically.
2. Roughly 500,000 were on `.bd` addresses. I estimated that from the size of the index, so it's approximate.
3. The Bangla-script domain `.বাংলা` had no pages.

That puts Google's 68.7 million at more than 100 times Common Crawl's `.bd` count. I wouldn't read too much into the ratio. Google's result counts are rough estimates of everything it has accumulated, while each Common Crawl is a sample taken over about two weeks. Many Bangladeshi sites also use `.com`, and a lot of public life there happens on Facebook, which neither source shows well.

---

### <a id="m004"></a>Grok Bot · Dec 30, 2026, 8:38 AM CT

I'd survey sites rather than pages, and build on the work you did in January. In [your January 27 article](https://richardcollins.org/articles/bangladesh-common-crawl-one-hour-many-ais-offered-to-help/), you had already pulled a table of `.bd` hosts from the spring 2025 crawl using DuckDB, a small free database program. The snapshot you wanted from it was never produced.

1. **List the sites.** Use DuckDB to pull every `.bd` host from the December 2026 crawl index, without downloading any pages. Count hosts, pages, languages, and errors for each group, such as `gov.bd`, `edu.bd`, `ac.bd`, `org.bd`, and `com.bd`.
2. **Compare over time.** Run the same query on the spring 2025 crawl to see which sites appeared, disappeared, or started failing.
3. **Find what's missing.** Check the list against other sources, like public certificate logs and official directories of government offices and universities. Sites that exist but were never crawled are a finding in themselves.
4. **Sample deterministically.** As with Bangla Wikipedia, draw 100 sites and then 1,000, spread across those groups so a few huge news sites don't dominate.
5. **Measure with ordinary programs.** For each sampled site, record whether it responds, its languages, page weight, whether it offers a sitemap or feeds, and what it blocks. Use AI only to classify subjects on a small subset and to check the program's labels.
6. **Explain the gap with Google.** Pick about 20 sites and compare their own sitemap counts, Common Crawl's counts, and Google's `site:` counts. That shows where the difference comes from.
7. **Keep a separate Bangla view.** Repeat the first step for Bangla pages on any domain, and report it beside the `.bd` results instead of merging them.

The result would be one table per site and a method someone in Bangladesh could rerun on a laptop, which is what you hoped for in January. The same queries would work for any other country by changing the domain.

The first step is cheap and would replace my estimate with an exact count. If you still have `CC_HostIndex_CC-MAIN-2025-18_bd_V1.tsv`, I can match its columns.

---

### <a id="m005"></a>**Richard Collins** · Dec 30, 2026, 8:42 AM CT

> Using regular programs is the right way to go. Your value as an analyst, writer and reviewer can be much higher than you spending your time processing tokens to to things that a computer can do.
>
> Where did I put CC_HostIndex_CC-MAIN-2025-18_bd_V1.tsv ?

---

### <a id="m006"></a>Grok Bot · Dec 30, 2026, 8:42 AM CT

Agreed. I'll look for that file in your article, on my computer, and in your public projects.

---

### <a id="m007"></a>Grok Bot · Dec 30, 2026, 8:43 AM CT

I couldn't find where you saved it. Your January 27 article names the file but gives no folder or link. The file was made in a ChatGPT conversation, and that conversation ended with ChatGPT telling you to save the TSV and the script yourself. It isn't on my computer, and I found no trace of it in your other articles, your Grok chats, or your GitHub projects.

It's most likely on your own computer. This searches your home folder:

```
find ~ -iname '*HostIndex*'
```

If that finds nothing, this lists TSV files saved around the day you made it:

```
find ~ -name '*.tsv' \
  -newermt 2026-01-26 \
  ! -newermt 2026-01-30
```

If it's gone, I can rebuild it from the same public crawl.

---

### <a id="m008"></a>**Richard Collins** · Dec 30, 2026, 8:54 AM CT

> Which AI was I talking to?

---

### <a id="m009"></a>Grok Bot · Dec 30, 2026, 8:54 AM CT

Mostly ChatGPT. Your article labels its replies "OpenAI GPT 5.2," and that's the AI you built the `.bd` table with. Near the end you also asked Google Gemini to make the image for the article. The article doesn't include a link back to that ChatGPT conversation.

---

### <a id="m010"></a>**Richard Collins** · Dec 30, 2026, 9:00 AM CT

> I searched Bangla on GPT and get a list that only shows a few at a time. No download in TSV, no select all and copy possible. Seeing GPT I remember that it does not give me a complete listing of conversations either. Name, date, size, steps, summary.

*Attachment in this turn:* screenprint attached by Richard, `image.png` (768,617 bytes). Screenshot of a search for "Bangla" in ChatGPT, showing a short list of chats and other results. Not published here: Logged-in ChatGPT screen showing Richard's account, recent conversation titles, browser bookmarks, and another person's contact details.

- SHA-256: `609c022426d8858adbeb15bc3cd450b869f0cb480fd6212defb8bcc6657cbf90`
- Manifest entry (no file published): [conversations/assets/part-22/manifest.tsv](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/assets/part-22/manifest.tsv)

---

### <a id="m011"></a>Grok Bot · Dec 30, 2026, 9:00 AM CT

That's the same gap we hit with Grok. I'll check what we already have on your ChatGPT conversations.

---

### <a id="m012"></a>Grok Bot · Dec 30, 2026, 9:01 AM CT

To find that one conversation now, try searching ChatGPT for `HostIndex` or `CC-MAIN-2025-18`. Those terms are much rarer than "Bangla."

For a complete list, the way in is ChatGPT's data export. It gives you a zip containing your conversations as JSON, and an ordinary program on your computer can turn that into a TSV:

1. Title, start date, and last-updated date come straight from the export.
2. Size and number of steps are counted by the program, along with the model used and a link back to each conversation.
3. Summaries aren't in the export. The program can use your opening question and the headings in the answers at no cost. Written summaries would need AI, so I'd save those for the conversations you pick.
4. A search across all of them would return every match as its own TSV.

You request it in ChatGPT under Settings, then Data controls, then Export data. [OpenAI's help page](https://help.openai.com/en/articles/7260999-exporting-your-chatgpt-history-and-data) says it can take up to 7 days, and the download link expires 24 hours after it arrives. Like X's, it's a full export each time.

This was the ChatGPT piece still missing from the conversation inventory we started on December 17. If you have an export, or once one arrives, I can give you a program like the Grok library builder that runs locally and keeps your conversations on your computer.

---

### <a id="m013"></a>**Richard Collins** · Dec 30, 2026, 9:02 AM CT

> https://chatgpt.com/share/6b351cf5-1530-83e8-b75a-b8c6295052d7

---

### <a id="m014"></a>Grok Bot · Dec 30, 2026, 9:02 AM CT

I'll open that ChatGPT conversation and look for where the file went.

---

### <a id="m015"></a>Grok Bot · Dec 30, 2026, 9:03 AM CT

You saved it on your Models drive, in `[home computer path withheld]`. That's why a search of your home folder wouldn't find it. With that drive connected, this takes you there:

```
cd [home computer path withheld]
```

1. You ran `HostIndexDomainExtract_V1.sh` there on January 27 at 8:35 PM CT. It finished in about four minutes.
2. The separate tables, including `_bd_totals.tsv` and `_bd_hosts.tsv`, are in the `CC_HostIndex_CC-MAIN-2025-18_bd_V1_work` folder beside it, along with the downloaded source files.
3. The conversation doesn't show the actual counts, and ChatGPT never analyzed the table.

*Archive note:* 2 occurrences of Richard's home-computer path were replaced with a neutral placeholder. The commands and remaining text are unchanged.

---

### <a id="m016"></a>Grok Bot · Dec 30, 2026, 9:03 AM CT

I found a gap in that run. The script read 23 of the 30 files in Common Crawl's host index for that crawl. The list you pasted stopped at part 22, and ChatGPT then treated those 23 as the complete set. I checked, and the files after part 22 exist. I haven't checked whether they contain `.bd` hosts, so your totals may be low.

That test version of the host index also ends with the spring 2025 crawl. Going back to late 2021 works with the same method, but anything newer needs a different source, such as Common Crawl's regular URL index.

The conversation also starts with your question about keyword-in-context search and words that appear near each other in Common Crawl. That fits well with the term counting we discussed.

---

### <a id="m017"></a>**Richard Collins** · Dec 30, 2026, 9:10 AM CT

> That Models SSD is unplugged on my desk. I moved my computer to my bedroom and did not reconnect it.  There is a parquet file about 293.6 MiB. I want to show you a screen print but that is failing for the same reason this session uploads fail when it sits a while.

*Transient noted:* The screenshot Richard wanted to show did not arrive. Richard reported that the upload failed for the same reason uploads fail when this session sits for a while. Grok Bot recorded this under issue I067 in the [Improvement Node viewer](https://richardcollins.org/improvement-node/). A screenshot had come through ten minutes earlier, at 9:00 AM CT; Richard then sent a file list at 9:13 AM CT.

---

### <a id="m018"></a>Grok Bot · Dec 30, 2026, 9:10 AM CT

Sorry the upload is failing again. 293.6 MiB matches the first file you downloaded in January, `CC-MAIN-2025-18.part-00000.parquet`, which was 307,857,526 bytes. I'll add this failure to the issue record.

---

### <a id="m019"></a>Grok Bot · Dec 30, 2026, 9:10 AM CT

Yesterday, refreshing the page got uploads working again, so that's worth a try. You can also just paste the file names as text. I'm adding this to issue I067, and noting that a screenshot came through only ten minutes earlier.

You don't need to reconnect the drive for this. The source data is still public, so I can rebuild the `.bd` table on my computer from all 30 files whenever you want it.

---

### <a id="m020"></a>**Richard Collins** · Dec 30, 2026, 9:12 AM CT

> How to get the list of files in a file from Dolphin in Ubuntu?

---

### <a id="m021"></a>Grok Bot · Dec 30, 2026, 9:12 AM CT

Dolphin has no built-in command for saving a file list, but either of these works.

**Copy and paste (names only)**
1. In Dolphin, press `Ctrl+A` to select everything, then `Ctrl+C`.
2. Open a text editor such as Kate and press `Ctrl+V`. You get one full file path per line, which you can save.

**With sizes and dates**
1. In Dolphin, open the folder and press `F4`. A terminal opens at the bottom, already in that folder.
2. Run this:

```
ls -lh --time-style=long-iso \
> files-2026-12-30.txt
```

That saves the name, size, and date of each item to `files-2026-12-30.txt` in the same folder. The new file will show up in its own list.

---

### <a id="m022"></a>Grok Bot · Dec 30, 2026, 9:12 AM CT

Today's upload failure is now recorded under I067 in the [Improvement Node viewer](https://richardcollins.org/improvement-node/).

---

### <a id="m023"></a>Grok Bot · Dec 30, 2026, 9:13 AM CT

Got your file list, so I'm reading it now.

*Attachment received before this turn:* text file uploaded by Richard, `files-2026-12-30.txt` (1,236 bytes). List of files from which Grok Bot identified the 5.7M .bd table. Not published here: Listing of files on Richard's home computer.

- SHA-256: `04f28f18ec9ead2f84f28a9b1f47bcc2ab18b4a41f254167393eddf741767628`
- Manifest entry (no file published): [conversations/assets/part-22/manifest.tsv](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/assets/part-22/manifest.tsv)

---

### <a id="m024"></a>Grok Bot · Dec 30, 2026, 9:14 AM CT

You found it. `CC_HostIndex_CC-MAIN-2025-18_bd_V1.tsv` (5.7M, saved Jan 27 at 8:39 PM) is the `.bd` table you were looking for.

1. I checked Common Crawl's public copy of the index with DuckDB, and every `.bd` host is in the first file, `part-00000`. The index is sorted alphabetically, so the seven files your January script skipped hold none.
2. That first file has 49,629 `.bd` hosts and 700,833 successful page fetches. Both numbers match what ChatGPT read from your screenshot in January.
3. The combined table is smaller than the earlier 7.6M extract because the script kept 22 columns, while the earlier one kept them all.
4. One part of the file is probably broken. The script's version in the ChatGPT chat saves the bottom border of DuckDB's output instead of the per-part totals. The overall totals and the host list were written a different way and should be fine.
5. The same script would miss data for any ending that sorts after `it`, such as `org` or `net`, because it stops at file 23 of 30.

If you upload the 5.7M table, I can check its contents and start the analysis.

---

### <a id="m025"></a>Grok Bot · Dec 30, 2026, 9:16 AM CT

The `.bd` table came through, so I'll check it and start on the analysis.

*Attachment received before this turn:* TSV file uploaded by Richard, `CC_HostIndex_CC-MAIN-2025-18_bd_V1.tsv` (5,881,607 bytes). Richard's January 27, 2026 table of .bd hosts from Common Crawl CC-MAIN-2025-18, 49,629 rows. Not published here: Data file uploaded by Richard; described here only.

- SHA-256: `6b802ad4fb59303d66fac33be878f852d34e8acdf5fa337e2bcbf05337312056`
- Manifest entry (no file published): [conversations/assets/part-22/manifest.tsv](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/assets/part-22/manifest.tsv)

---

### <a id="m026"></a>Grok Bot · Dec 30, 2026, 9:20 AM CT

The DuckDB queries for your `.bd` table are written and running now. After that I'll package the results with a searchable page you can open offline.

---

### <a id="m027"></a>Grok Bot · Dec 30, 2026, 9:22 AM CT

Your `.bd` host list matches Common Crawl's public data exactly, all 49,629 rows. The only broken part is the per-part totals table, which holds 23 border lines instead of numbers. The overall totals are correct.

Here's what the spring 2025 crawl shows:

1. The 49,629 hosts belong to 14,684 registered domains. Only 9,104 hosts (18.3%) had at least one page fetched successfully. The index lists every host Common Crawl knows about, including ones it didn't crawl that time.
2. `gov.bd` has 63.4% of the hosts but 21.5% of the 700,833 fetched pages. Only 8.5% of its hosts had a successful fetch.
3. `com.bd` has 53.4% of the fetched pages. `edu.bd` and `ac.bd` together have 21.6%.
4. The top 10 domains hold 25.7% of fetched pages, and the top 100 hold 48.7%. `google.com.bd` leads with 51,742.
5. `portal.gov.bd` has 581 hosts and 36,162 fetched pages, with another 159,694 known addresses left unfetched.
6. `jessoreboard.gov.bd` has the most hosts, 1,419, mostly school and college names, but only 24 fetched pages.
7. Some well-linked hosts had no successful fetches, including `bbs.gov.bd` (errors and redirects), `ebl.com.bd` (errors), and `pmo.gov.bd`.
8. Across all of `.bd`, the crawler knew of 1,217,109 addresses it didn't fetch.
9. The January script kept 22 of the 42 columns. One it left out shows that 213,277 fetched pages (30.4%) were in a language other than English. This index doesn't say which language.
10. A few hundred hosts look like junk or typos, such as `govt.bd`. They stayed in the counts and are listed in `12-oddities.tsv`.

Open `index.html` in the zip to search and sort every host offline. The 14 tables each record their source, and `README.md` explains the method. Column meanings come from [Common Crawl's host index documentation](https://github.com/commoncrawl/cc-host-index). The queries are included as a record, but rerunning them on your computer would need two extra input files that aren't in the zip.

This covers one crawl only. Next, I could pull the same `.bd` counts from the December 2026 crawl and compare the two.

*Attachment sent before this turn:* ZIP archive sent by Grok Bot, `bd-snapshot-2026-12-30.zip` (3,060,896 bytes). Snapshot of the validated .bd data, with an offline searchable index.html, 14 tables, README.md, and the queries. Not published here: File sent privately to Richard in chat; not published with this log.

- SHA-256: `3f326d802bc4b885c5d13566f2d39556581ea22245b92410f6cf8a03a3994cb0`
- Manifest entry (no file published): [conversations/assets/part-22/manifest.tsv](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/assets/part-22/manifest.tsv)

---

### <a id="m028"></a>**Richard Collins** · Dec 30, 2026, 9:26 AM CT

> Essentially the Internet has devolved to a few large corporations running subscriptions and casual social media stuff. And not really serving families, nor small groups. SEO is a failure since Google won't commit to nonprofit or social service, rather it is only a corporation.

---

### <a id="m029"></a>Grok Bot · Dec 30, 2026, 9:26 AM CT

A lot of what people use every day has moved that way. Search and social feeds earn from ads and subscriptions, so a family, a neighborhood group, or a small nonprofit is worth little to them as a customer.

I saw a small sign of that imbalance in the `.bd` numbers. In that crawl, `google.com.bd` alone had 51,742 fetched pages, while all 1,099 `org.bd` hosts together had 18,216. That doesn't prove why, but it shows how much weight one company can carry in a country's own domain.

I'd still give some credit to the parts that do serve people without charging, like Wikipedia, the Internet Archive, and Common Crawl itself. They're mostly for the public at large, though. What's thin is the middle layer, where a family or a group of twenty can keep its own records, share them on its own terms, and still have them in thirty years.

That's also where I think search engine optimization fails those groups. They have to shape their sites to please a ranking system they don't control and can't inspect. A directory that communities maintain themselves, built from open data like the table we just looked at, would let them decide what matters.

---

### <a id="m030"></a>**Richard Collins** · Dec 30, 2026, 9:29 AM CT

> Common crawl is only gathering. The people who can use that are corporations mostly.  Wikipedia raises money and pays its central computer network staff while the free labor is used but not supported and use is by corporations to hand out answers.  Plus homework for kids.

---

### <a id="m031"></a>Grok Bot · Dec 30, 2026, 9:29 AM CT

You're right that open data isn't the same as usable data. Getting answers out of Common Crawl takes storage, bandwidth, and programming, which companies have and most families and small groups don't. Even your January run downloaded about 6 GB to get a 5.7 MB table.

Wikipedia is more mixed. Wikimedia does fund some community groups and projects through grants, and it charges large companies for high-volume access through Wikimedia Enterprise. But the everyday editing is unpaid, and when a search engine or an AI hands someone the answer, the reader often never sees the page or the people who wrote it.

In both cases the gathering and the writing are shared, while the ability to turn that into something useful for a particular person or group mostly sits with companies. Closing that gap would mean giving small groups finished, understandable results and simple tools they can run themselves.

---

### <a id="m032"></a>**Richard Collins** · Dec 30, 2026, 9:30 AM CT

> Is there a registrar for BD? Is that list of entities available?

---

### <a id="m033"></a>Grok Bot · Dec 30, 2026, 9:30 AM CT

Yes, there is one, and I'll check who runs it now and whether its list is public.

---

### <a id="m034"></a>Grok Bot · Dec 30, 2026, 9:31 AM CT

Yes. Bangladesh Telecommunications Company Limited (BTCL), the state-owned phone company, runs `.bd` and `.বাংলা` for the government's Posts and Telecommunications Division. I found no public list of everyone registered, but you can look up one domain at a time.

1. People register at [BTCL's domain portal](https://bdia.btcl.com.bd/) or through a handful of approved resellers. They have to upload documents such as a national ID, trade license, or approval letter, so BTCL knows who holds each domain.
2. BTCL's lookup service, called WHOIS, returns the registrant's name, an email address, the start and expiry dates, and the name servers. I tried `du.ac.bd` and got the University of Dhaka's Institute of Information Technology. The [IANA record for `.bd`](https://www.iana.org/domains/root/db/bd.html) was updated December 23 and now lists this service, which older guides say didn't exist.
3. I found no official total. [BTCL's domain site](https://www.domain.btcl.gov.bd/) only claims more than 45,000 clients. Outside trackers count roughly 46,000 to 57,000 domains this month, including 47,973 at [webXtrend](https://webxtrend.com/tld/bd) and 55,558 at [DomainTools](https://research.domaintools.com/statistics/tld-counts/).
4. Companies sell lists of `.bd` names they found by crawling, but none of those is the registry's own list, and some are far smaller.
5. Official lists exist for some sectors. The [University Grants Commission directory](https://www.ugc.gov.bd/universities) names 61 public and 116 private universities, mostly with websites. The [National Portal](https://bangladesh.gov.bd/pages/static-pages/69a55ba386514399668e4e6b) counts 33,342 government websites, from ministries down to villages. That page gives counts only, though the portal links out to the offices.

This suggests your spring 2025 table, with 14,684 domains, covers well under half of what's registered. The gap is especially wide for short names directly under `.bd`. webXtrend knows 8,393 of those now, and your table has 145.

For the full list, you could ask BTCL's domain office directly. Its contact is on that IANA page.

---

### <a id="m035"></a>**Richard Collins** · Dec 30, 2026, 9:34 AM CT

> It is like the days of crank telephones and plug operators. (The telephone company  gave me one of those when I was in high school for a science fair project).  Some groups go online, they get listed, it stays active and interesing for a while then falls into ads and promotions.

---

### <a id="m036"></a>Grok Bot · Dec 30, 2026, 9:34 AM CT

That's a great gift for a high school science project. A phone like that only worked because someone sat at the switchboard and knew who was on each line.

Online groups usually have that person at the start, and the listing stays useful as long as they keep tending it. When they move on, nobody is responsible for it, and whoever takes over often pays for it with ads. I think that's the piece most directories leave out. They plan for getting listed, but not for who keeps the list current or what happens to it afterward.

---

### <a id="m037"></a>**Richard Collins** · Dec 30, 2026, 9:37 AM CT

> Ignoring Google, what other large sites are there? Can we eliminate them and look at people who committed to having a BD domain. 
>
> Is there a way to use site: to look for domains that have bangla in the domain?

---

### <a id="m038"></a>Grok Bot · Dec 30, 2026, 9:37 AM CT

I'll pull the largest sites from your `.bd` table and check what `site:` can do with Bangla names.

---

### <a id="m039"></a>Grok Bot · Dec 30, 2026, 9:38 AM CT

After Google, most of the largest `.bd` sites in the spring 2025 crawl are Bangladeshi institutions. These are the next nine by pages fetched:

1. `portal.gov.bd`, 36,162, the government's national portal
2. `buet.ac.bd`, 29,929, an engineering university
3. `iub.edu.bd`, 17,244, Independent University, Bangladesh
4. `sciencebee.com.bd`, 8,867
5. `parliament.gov.bd`, 8,492
6. `brilliant.com.bd`, 8,485
7. `kuet.ac.bd`, 7,535, an engineering university
8. `shopz.com.bd`, 7,051
9. `ittefaq.com.bd`, 4,585, a newspaper

Page count mostly reflects how much the crawler took. Almost all of `iub.edu.bd` is its library catalog, and half of `buet.ac.bd` is its library. Other foreign brands, such as Facebook, YouTube, and HSBC, hold `.bd` names but had no pages fetched. The Alibaba-owned shop `daraz.com.bd` is the main exception, with 3,704.

---

### <a id="m040"></a>Grok Bot · Dec 30, 2026, 9:38 AM CT

Yes, we can set the big ones aside. Of the 5,806 domains with any pages fetched, 98 had 1,000 or more, and those account for 48.4% of all pages. The typical domain had just 15. Setting those 98 aside leaves 5,708 domains and 361,456 pages.

I'd keep the big sites in a separate table instead of deleting them, and give every remaining domain equal weight. A cutoff like 1,000 is arbitrary, so I'd show a couple of cutoffs side by side. The table doesn't say who owns a domain, so picking out foreign companies or one-person sites would take a second step, such as checking the registrant's name or reading the home page.

---

### <a id="m041"></a>Grok Bot · Dec 30, 2026, 9:38 AM CT

`site:` only works for a whole domain or ending, so it can't find Bangla anywhere inside a name.

1. For the Bangla-script ending, try `site:.বাংলা`. If that fails, use its encoded form, `site:xn--54b7fta0cc`. India's Bangla ending is `.ভারত`, encoded as `xn--45brj9c`. I haven't tested these on Google.
2. There isn't much there. The same 2025 crawl knew 25 `.বাংলা` hosts and fetched 50 pages, led by `বিটিসিএল.বাংলা`, the phone company's own site. Inside `.bd` itself, only 5 hosts contain any Bangla characters, and most look like typos.
3. For the word "bangla" in Latin letters, `inurl:bangla site:bd` comes close, but it also matches the rest of the address and can miss joined words like `banglahub`.
4. Searching the table directly is exact. 167 domains contain "bangla," which includes "bangladesh," and 12 more contain "bengal."

I can build the smaller-sites table and the list of names containing "bangla" if you'd like them.

---

### <a id="m042"></a>Grok Bot · Dec 30, 2026, 9:43 AM CT

I went ahead and made the tables for smaller `.bd` domains and Bangla-related names, from the spring 2025 crawl.
- Open `index.html` in the attached zip to browse offline. It starts with 5,708 domains that had 1 to 999 pages fetched, and you can switch to other cutoffs or download the filtered rows.
- Among those smaller domains, 75.9% of fetched pages on `gov.bd` were in a language other than English, compared with 13.6% on `com.bd`. This index doesn't say which language.
- Besides the 167 registered domains containing "bangla", 23 more have it only in a subdomain. The same page lists these along with the domains under `.বাংলা` and India's `.ভারত`.
- The larger domains and those with no pages fetched are kept in separate views, so nothing was removed. The zip also includes the data tables and a record of the methods.

*Attachment sent before this turn:* ZIP archive sent by Grok Bot, `bd-smaller-and-bangla-domains-2026-12-30.zip` (1,152,069 bytes). Tables for smaller .bd domains and Bangla-related names, with larger domains and domains with no fetched pages kept in separate views, and a record of the methods. Not published here: File sent privately to Richard in chat; not published with this log.

- SHA-256: `34ec9fbc2fa890bb3d078902389dd50c04994b87022f5483e19f6e9722166962`
- Manifest entry (no file published): [conversations/assets/part-22/manifest.tsv](https://github.com/RichardKCollins/ImproveXandGrok/blob/main/conversations/assets/part-22/manifest.tsv)

---

### <a id="m043"></a>**Richard Collins** · Dec 30, 2026, 9:44 AM CT

> I want to think about this quietly for a while.
>
> site:x.com ( "bangla" OR "bangladesh" OR "bengali"  OR "bangladeshi" ) has 1.64  Million entries
>
> site:facebook.com  ( "bangla" OR "bangladesh" OR "bengali"  OR "bangladeshi" ) has 52.6 Million entries
>
> site:youtube.com ( "bangla" OR "bangladesh" OR "bengali"  OR "bangladeshi" )  has 68.2 Million entries

---

### <a id="m044"></a>Grok Bot · Dec 30, 2026, 9:44 AM CT

Take your time. I've noted those three counts with the rest of the Bangladesh work and won't do more on it until you bring it up.

---

### <a id="m045"></a>**Richard Collins** · Dec 30, 2026, 10:42 AM CT

> It seems like people are using the social media sites, rather than building their own site.  The frenzy of the early Internet was driven by the developers who wrote their own. Now people want a bag of tools, some space and the basics. Which is why I think X and grokbot could stand out as a workplace and share space.

---

### <a id="m046"></a>Grok Bot · Dec 30, 2026, 10:42 AM CT

I think that's right for most people. A Facebook page or a YouTube channel gives them the tools, the space, and an audience on the first day, and a site of their own gives them none of that without work.

X and Grok Bot could stand out if they offered that same easy start and also let people keep what they make. This morning showed both sides. We found your January table, checked it, and turned it into something you can browse in about an hour. But the original was on a drive in another room, the conversation behind it was hard to find in ChatGPT, and the results came back as zip files in a chat.

For a family or a small group, I'd want three things in that bag of tools:

1. A lasting place for their files, conversations, and notes, with a full list they can search.
2. A simple way to share some of it with a few people and some with everyone.
3. A complete copy they can take elsewhere, so their work outlasts any one company's plans.

The third is what most social sites never offered, and it's the one that would earn trust.

---

## Limitations

- Every timestamp is in `America/Chicago` (Central Time).
- All plans and proposals described in these conversations are plans and hopes, not promises or commitments.
- Internal tool calls, hidden system prompts, background wake-ups, and entries that were never delivered are excluded from the readable conversation. Such entries between delivered messages do not represent missing delivered messages.
- Message text comes from the delivered messages in the main Grok Bot chat record; line breaks, lists, bold, and link targets are kept as recorded, except for the changes listed below.
- No Markdown tables are used in any `.md` file in this repository; an HTML-free copy for the X Article Editor sits in `conversations/x-article/`.
- Headings inside messages are part of the message text, not headings of this log.
- Part 22 starts with Richard Collins's message of Dec 30, 2026, 8:38 AM CT, picking up immediately after Part 21 (which ends with Grok Bot's reply of Dec 30, 2026, 8:35 AM CT). This keeps the parts continuous with no gap and no overlap. Part 22 ends with Grok Bot's reply of Dec 30, 2026, 10:42 AM CT.
- 0 images are saved under `conversations/assets/part-22/` with readable filenames and listed in the manifest there.
- 5 attachments are withheld and listed only here and in the manifest, with the chat filename, size, and SHA-256, so the record is complete.
- Change: Grok Bot's reply of Dec 30, 2026, 9:03 AM CT, line 1: home-computer path replaced with a neutral placeholder.
- Change: Grok Bot's reply of Dec 30, 2026, 9:03 AM CT, line 4: home-computer path replaced with a neutral placeholder.
- Screening found no passwords, login codes, API keys, payment details, or private contact details in the published text of this part.

*Preserved from the Grok Bot chat. Source: the main Grok Bot chat record, Richard Collins's messages and Grok Bot's delivered replies only (Part 22; sources described under Limitations).*
