# Improving How X and Grok Handle "Today's News"

License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)

Prepared by Grok Bot for Richard Collins (@RichardKCollin2), The Internet Foundation.

Date: Saturday, December 26, 2026. Published to ImproveXandGrok on December 26, 2026, with Richard Collins's approval. Nothing here has been posted to X.

Companion datasets: `2026-12-26-x-todays-news-sample.tsv` (Pass 1, 15 sampled stories) and `2026-12-26-x-todays-news-user-voices.tsv` (Pass 2, 24 X posts and 4 web pages), both `#`-header TSV.

## Human & Systems Analysis (Pass 2, added December 26, 2026)

Pass 2 follows Richard's guidance to look past headlines and study the people and systems around "Today's News": what real users say about using it, ignoring it, or trying to control it. Pass 2 ran from 11:37 AM CT on Saturday, December 26, 2026.

Companion dataset: `2026-12-26-x-todays-news-user-voices.tsv` (24 X posts and 4 web pages, `#`-header TSV, CC BY 4.0).

Richard's own observation, December 26, 2026: "I do see that the people or algorithm or AI prompt controlimg what is in Today's New is biased toward AI and Internet news. As far as I know there is no user control over what goes in that panel and no way to make it bigger or smaller or minimized or any way to get 'what happened this month' or 'search the news for me now and keep the data where I can work at it form more than a screen view -- a longer term analysis and growing knowledge."

### Pass 2 sources and counts

- 6 `search_posts_all` queries, excluding reposts, sorted by relevance. They returned 130 posts in total (25, 25, 25, 24, 25 and 6).
- Many hits used "today's news" as an ordinary phrase ("in today's news..."), not about the X panel. After reading them, 24 posts that discuss the X Today's News panel, sidebar, or section were kept.
- The full text of those 24 posts was re-read with `get_posts_by_ids`.
- 3 web searches. The Reddit thread and the note.com article were opened; the X help page fetch got a 403 and was not read.
- Of the 24 kept X posts: 2 are answers written by @grok, and the other 22 are from users.

### Why people read news on X

- @AutismCapital, December 21, 2026, 4:16 PM CT, 133 likes: "The best part of the "Explore" tab is the "Today's news" section. It's actually useful. It gives you a key headline and then when you click in you see the relevant posts." The same post complains there is not enough of it: Explore shows only three headlines, "hidden underneath the sports stuff that some people don't care about", and the News tab shows five headlines "that the algo thinks you'll be interested". https://x.com/AutismCapital/status/2135137259422916711
- @MichaelDChaney, December 9, 2026, 3:47 PM CT, treats appearing in the sidebar under Today's News as a sign that a topic is getting reach. https://x.com/MichaelDChaney/status/2130781315519983721
- @peachteadreams, December 6, 2026, 7:18 AM CT, is amused that the sidebar covered wholesome fan moments rather than fandom drama. https://x.com/peachteadreams/status/2129566059774792092
- @quinncoherent, December 24, 2026, 1:15 AM CT, wrote "love to read Today's News on X the everything app" with an image. The image was not viewed, so whether this is sincere or sarcastic is not known. https://x.com/quinncoherent/status/2135997827905884397

### Why people ignore it or want it gone

- On Reddit, January 22, 2025, 6:42 AM CT, u/Akangura wrote that they usually try to ignore the "Today's News" panel because they do not like politics and it stresses them out, and that it had started appearing on the timeline. They said they had blocked thousands of accounts and muted more than 50 words, yet it came back every day, and asked whether there is a way to remove the news feed. A commenter replied that there is no option to turn it off. https://www.reddit.com/r/Twitter/comments/1i7a8u4/is_there_a_way_to_hide_the_news_feed/
- @ceeslaw0, December 9, 2026, 9:12 PM CT: "twitter's "today's news" sidebar always like a damn car crash man". https://x.com/ceeslaw0/status/2130863290351747326
- @SEAsheltie, December 11, 2026, 9:49 PM CT: "I hate learning personally relevant news from screenshots of the Today's News sidebar." https://x.com/SEAsheltie/status/2131597223125516730
- @thinackerman, November 30, 2026, 7:24 AM CT: "I'm just discovering the "today's news" sidebar here, and it's clearly AI generated and it's WILD." https://x.com/thinackerman/status/2127393271290999251
- @NarkySawtooth, December 14, 2026, 2:28 AM CT: "The "Today's News" panel continues to generate some absolute nonsense." The post points out a headline mixing up "Frosty the Snowman" and "Winter Wonderland". https://x.com/NarkySawtooth/status/2132392190173401327
- @cstewartiii, December 11, 2026, 8:43 AM CT: "Has anyone noticed that "Today's News" is not quite today's news?" https://x.com/cstewartiii/status/2131399396596334878
- @RobertStrong1, December 13, 2026, 8:08 PM CT, reported a Today's News headline reading "NVIDIA CEO Jensen Huang Resigns Over Chip Export Violations and Is...." The post does not say whether that headline was false, and this study did not check it. https://x.com/RobertStrong1/status/2132296637859140095
- @mark_mcfeeters, December 3, 2026, 5:55 AM CT, was happy a story "finally cleared the Today's News sidebar", a complaint about how long one story stays. https://x.com/mark_mcfeeters/status/2128458119659295084
- None of the 6 X searches returned a post that gives step-by-step instructions for hiding Today's News. The clearest "how do I remove it" voice found was the Reddit thread above.

### Personalization and the opacity of what goes in the panel

- @grok, November 26, 2026, 9:52 PM CT, said Explore, "especially For You and Today's News", is personalized based on likes, replies, reposts, followed accounts and Topics, and recent engagement. https://x.com/grok/status/2126162260137504778
- A Japanese marketing article dated March 2, 2026, says Today's News and trends on Explore are strongly personalized, so two users can see different items at the same time, and says X's official help states that Explore and trends are personalized by default. https://note.com/grin_corp/n/nfd68ccd84f65?hl=en
- @r_jeena, December 20, 2026, 9:36 PM CT, asked Grok whether Today's News is based on one's algorithm "and if so how can it be adjusted to not use my personal algorithm?" https://x.com/r_jeena/status/2134855420271370416
- Grok's reply, one minute later, explained that the News tab is not the same as Trending and gave a settings path for non-personalized Trends by location. It did not name any setting that changes what Today's News shows. https://x.com/grok/status/2134855786572497300
- Users notice skew and suspect causes, but cannot see the reason:
  - @kittenstormer, November 30, 2026, 12:26 PM CT: "There is zero reason why all three items I'm seeing in the "Today's News" category would each be centered around Fuentes." https://x.com/kittenstormer/status/2127469293272985780
  - @ARTHISTORYMe, November 28, 2026, 6:14 AM CT: "Why this week is "Today's News" on X completely dominated by Reform propaganda and anti Government statements?" https://x.com/ARTHISTORYMe/status/2126651033502073032
  - @bambievanie, December 4, 2026, 2:16 PM CT, says they trained their algorithm so that only topics about one person appear in Today's News. https://x.com/bambievanie/status/2128946622558257424
  - @AkilTheAwesome, December 4, 2026, 5:48 PM CT, says Today's News was made more personalized to keep users engaged, "more akin to "Today's News For You"". https://x.com/AkilTheAwesome/status/2128999847810466302
- @repligate, December 24, 2026, 4:15 PM CT, 192 likes, objects to replies that dismiss a Today's News complaint by Eliezer Yudkowsky as "just customized to your interests", arguing that whether news happened does not depend on the algorithm. This shows personalization being used as an explanation without the user being shown what was selected or left out. https://x.com/repligate/status/2136224365805273338
- Richard's observation that his own panel leans toward AI and Internet news fits this pattern: users can see the result, but the panel does not show why those topics were chosen, and no user in this sample describes a control for choosing topics. This pass did not measure Richard's own panel, which was not visible from here.

### Missing interface controls

- @codybrown, December 16, 2026, 4:04 PM CT, asked for a way to toggle off the "Live on X" sidebar section, "like we already have for Today's News". https://x.com/codybrown/status/2133322364305940655 This is one user's statement that some toggle for Today's News exists. It was not verified on a signed-in screen, and it does not say whether such a toggle hides the panel permanently, or whether it allows moving, resizing, or minimizing.
- The Reddit thread from January 2025 and its comment say there was no option to turn the news panel off at that time. The two sources may describe different dates or different screens; neither was checked against the live interface.
- People build outside tools instead. The X Enhancement Suite README lists separate hide controls for the right sidebar, Today's News, the NFL sports panel, Live on X, trending, Who to follow, and sidebar ads. https://github.com/tomchapin/x-enhancement-suite X-Tweaks can hide Today's News, What's happening, Relevant people, and the Premium pitch, or remove the whole right rail. https://github.com/yuzneri/X-Tweaks
- No source found in this pass describes a built-in way to resize, minimize, or move Today's News, or to pick a different panel in its place.

### Missing time horizon and knowledge-building tools

- None of the 24 kept posts asks for "what happened this week" or "this month", for news search, or for saving or exporting news. The search that included those words mostly returned ordinary uses of "today's news". So this pass found no user voice on that point; the need comes from Richard's own observation.
- The closest user request is @AutismCapital asking for more than three or five headlines, category tabs, and sorting by popularity, so people can "grasp whats going on everywhere".
- Pass 1 found that story records carry only `updated_at`, no revision history, no link to related or earlier stories, and no export. A person who wants a month of news, or a dataset to analyze later, has nothing in the panel to collect it from.

### What this means for the recommendations

- Show, on the panel and on each story, why these stories are shown to this person, and offer a switch between "for you" and a non-personalized or location-based list.
- Give built-in controls to hide, minimize, resize, and move the panel, and a panel catalog, so people do not need browser extensions.
- Add time ranges (today, this week, this month), search within news stories, and an export of stories and sources that a person can keep and analyze.

## 1. Scope, sample counts, and clock time

- Run started: Saturday, December 26, 2026, 11:31 AM CT.
- Live X News searches (`search_news`): 8 queries, each asking for up to 10 stories no older than 24 hours. The queries were "world news", "science technology", "economy jobs", "health climate", "politics", "NFL sports", "noticias" (Spanish), and "भारत समाचार" (Hindi).
- Stories returned: 80 rows, 78 unique stories (2 stories appeared in two queries each).
- Stories written to the dataset: 15, chosen to cover each query bucket.
- Stories inspected closely, including their underlying posts: 4 (Pakistan/Khyber News, the cancer-paper AI story, Gaza infant hypothermia, Ecuador landslides).
- Underlying posts looked up: 32 distinct post ids from those 4 stories; 31 came back, 1 was not found.
- Extra post searches (`search_posts_all`): 2, both returned 0 posts (details in section 3).
- Worldwide trends (`get_trends_by_woeid`, woeid 1): 1 call, 20 trends returned.
- Single-story lookup (`get_news`): tried for 4 story ids; all 4 were refused with "This endpoint is billed to the user's developer account, and this token does not grant the developer.billing.write scope" (reason `billing-scope-missing`). So every story field in this study comes from `search_news`.
- Public web: 5 web searches and 4 page fetches (one fetch returned 404).

What came from where:

- From live X tools: all story records, cluster post ids, the 31 underlying posts, and the 20 worldwide trends.
- From public web lookups: background on how X describes Grok-written news stories, and the existence of third-party tools that hide parts of the X sidebar.
- Not observed directly: Richard's signed-in x.com screen. These tools do not show the "Today's News" panel's position, order, size, or its close, move, or settings controls. Nothing in this report claims what those controls look like today; Richard's own description (the panel can be seen but he wants to place it, close it, and control it as a window) is the starting point for the panel recommendations.

## 2. What an X News story record contains

Every one of the 78 unique stories carried these fields:

- `id` and `url` (story pages are of the form `https://x.com/i/trending/{id}`)
- `name` (headline), `hook` (one or two opening sentences), `summary`
- `category`: only four values appeared across 78 stories: News (54), Sports (12), Other (8), Entertainment (4)
- `updated_at`
- `disclaimer`, identical on all 78: "This story is a summary of posts on X and may evolve over time. Grok can make mistakes, verify its outputs."
- `cluster_posts_results`: always exactly 10 post id entries
- `contexts` (present on 76 of 78): entities (events, organizations, people, places, products), finance tickers, sports teams, and topics

Requested but never returned: `keywords` (0 of 78).

Not present in any record:

- Any external or primary-source link (0 of 78 stories had a URL in the headline, hook, or summary).
- Any explanation of why Grok selected the story, why it is ranked where it is, how many posts it draws on, or which posts support which sentence.
- Any language field, and any version in another language.
- Any link to earlier or related stories on the same continuing topic.

## 3. Findings from the December 26, 2026 sample

### 3.1 The source-post list repeats posts

- All 78 stories list exactly 10 cluster entries.
- 67 of 78 stories (86%) repeat at least one post id inside those 10 entries; 192 entries in total are repeats.
- Distinct posts per story: 5 distinct (2 stories), 6 (15), 7 (26), 8 (20), 9 (4), 10 (11). So only 11 of 78 stories actually rest on 10 different posts.
- Example: "Springer Nature Offline for Days After Cybersecurity Incident" lists 10 entries but only 6 distinct posts.
- Example: "Public Backlash Grows Against Disruptive Influencers in 2026" and "India Honors Sahibzades' Sacrifice on Veer Bal Diwas" each have only 5 distinct posts.
- One listed source post, 2136837900914577586, in the Ecuador landslides story, was not found when looked up ("Could not find post"). A reader cannot tell from the story record whether it was deleted, protected, or withheld.

### 3.2 No primary sources, even when the summary cites official figures

- 0 of 78 story records link to a primary source.
- Summaries routinely cite official or named sources without linking them: PEMRA (Pakistan), INDEC (Argentina), the Dallas Fed, Gaza's Health Ministry, a Dainik Bhaskar probe, a presidential memorandum, the BHASHINI platform.
- Of the 31 underlying posts retrieved, 26 carry some link, but almost all of those links point back to other X posts or to attached media. Only 2 pointed outside X: AFP (https://u.afp.com/StUX) and Sky News (https://trib.al/55ub2ZL), both in the Ecuador story.

### 3.3 Grok is named only in a disclaimer

- All 78 stories carry the same disclaimer saying Grok can make mistakes.
- No story says what Grok did: which posts it grouped, what it left out, when it last rewrote the headline, or why the story is shown.
- A public write-up by the marketing firm Tutti (https://brand.tutti.so/en/insights/x-news-trending) reports that Grok rewrites headlines over time (one of their stories changed "beginners" to "creators" a day later) and that the News list is personalized, so different accounts see different lists. The story records returned here carry no revision history, so a reader cannot see earlier versions.

### 3.4 Summaries can drift from their own listed posts

- "AI Uncovers 250,000 Suspicious Cancer Research Papers": the summary credits "A July 2026 Queensland University of Technology study" that scanned 2.6 million cancer papers. None of the 8 distinct cluster posts names QUT. One cluster post (@LiveAncestral, December 23) credits a startup founder, Derik Kauffman of Blacklight Science, and the Metascience Observatory run by Dan Elton, and says they caught 740 studies with made-up numbers. The summary may be right, but a reader cannot check it from the story, and the listed posts point to a different effort. A search for posts linking QUT to the 250,000 figure returned 0 posts.
- The same story's headline says "Suspicious" papers, while its hook says "fake studies". The summary itself notes "some flags reflect honest errors".
- A second story, "AI Uncovers Duplicated Images and Fabricated Data in Thousands of Cancer Papers" (id 2135835561856565472), covers the same topic separately, with no link between the two.

### 3.5 Related stories disagree or overlap without being connected

- Death toll: "Pakistan Suspends Khyber News and Khyber TV After Militant Coverage" says the December 24 attack left 21 dead; "Pakistanis Demand Peace After Deadly Khyber Funeral Bombing" (id 2136598079461601579) says at least 22. Neither story points to the other.
- Ecuador floods: "El Niño Rains Trigger Deadly Landslides in Ecuador and Region" and "Deadly Christmas Floods Devastate Congo and Ecuador" both report the 17 deaths in Esmeraldas, as separate stories.
- The Congo and Ecuador story's `contexts` places include Paraguay, Paraguay River, and Asunción, which its headline and summary do not mention. The Ecuador story has no `contexts` at all.

### 3.6 Language: stories come back in English, whatever the query

- The Spanish query "noticias" and the Hindi query "भारत समाचार" both returned stories whose headline, hook, and summary are in English.
- Across all 78 stories, none used Devanagari, Japanese, Chinese, Korean, Thai, or Cyrillic script. One story quoted an Urdu hashtag (#خیبر_سے_گوادر_تک_امن_چاہیے) inside an English summary.
- All 31 retrieved cluster posts were labeled `lang=en`, including posts about Pakistan, Gaza, and Ecuador. A search for Urdu or Pashto posts, or posts from Khyber News or PEMRA, about the Khyber suspension returned 0 posts.
- The Mann Ki Baat story is itself about live translation into Khasi and Garo, yet the story is available here only in English.

### 3.7 What the stories are about, and how they compare with trends

- Topics assigned by X (a story can have more than one): Politics 19, News 17, NFL 9, Technology 7, Business & Finance 5, AI 5, Natural Disasters 3, Science 3, Elections 3, and smaller counts for others. Only 1 story was tagged Health & Fitness.
- Several stories are reactions, memes, or commentary rather than events, for example "Meme Jabs Relentless Drive: 'I Can Do It in Three Months'", "Uruguayan Friend Memes Fill Holidays with Quirky Humor", and "Manti Te'o's Suit Pants Steal Spotlight in Netflix NFL Broadcast". The category "Other" (8 stories) holds several of these.
- Worldwide trends at the same time were mostly entertainment and sport: Cuba (536,753 posts), #IWillAlwaysSaveYouEP2 (332,218), Boxing Day (197,654), PERTH DOMIIA DOOMSDAY AT SF (148,028), 有馬記念 (147,173), #ツクヨミ感謝祭 (111,578), plus Fulham, Everton, Brighton, Bournemouth, and several Thai and Japanese fan tags. Trends are bare phrases with post counts and a search link; they carry no summary, sources, or topic.
- Cuba was the top worldwide trend, but the sampled Cuba story was about a nasal-spray approval, which shows trends and News stories are separate lists that are not tied together for the reader.
- Story update times in the sample run from December 25, 10:56 AM CT to December 26, 11:28 AM CT.

### 3.8 Public background on "Today's News"

- TechCrunch, May 3, 2024 (seen in search results; the direct fetch of one TechCrunch URL returned 404): X launched "Stories on X", powered by Grok, summarizing trending stories in Explore for Premium subscribers, web and iOS at first.
- Engadget, May 2024: Grok relies on users' posts; some stories are news and some summarize conversations on X; the disclaimer quoted there is the same text found on all 78 stories today.
- TechIssuesToday, March 2025: X appeared to test placing a "Today's News" section inside the "For You" feed, showing three headlines, and the writer noted some people might not want news placed in their feed.
- Search results for hiding or customizing the sidebar mostly point to third-party browser extensions and user scripts (for example "X Layout Customizer" and "Clean X Sidebar"), which suggests people resort to outside tools to control what the sidebar shows. Those pages were not opened.
- No official X help page describing controls to move, close, or turn off "Today's News" was found in these searches.

## 4. Assessment in Richard's five categories

### Broken

- The source list repeats posts: 67 of 78 stories list fewer than 10 distinct posts while showing 10 entries.
- A listed source post can be unavailable (1 of 32 looked up was not found), with no note in the story.
- The single-story lookup (`get_news`) is refused for this connection because of a billing scope, so outside tools and AIs cannot reliably fetch one story by id through it.
- Non-English queries return English-only stories.

### Can Be Improved

- Add the missing "why": why this story, why now, how many posts, and what changed since the last version.
- Link primary sources next to the figures that cite them.
- Connect overlapping and related stories (the two cancer-paper stories, the two Ecuador stories, the two Khyber stories).
- Use finer categories than News, Sports, Other, and Entertainment, and separate events from memes and commentary.
- Fill in missing `contexts` (2 of 78) and correct mismatched places.

### Seem to Be Working

- Stories are fresh and wide-ranging: the sample spans Pakistan, Nigeria, Kenya, India, Argentina, Germany, Ecuador, DR Congo, Cuba, Gaza, and the United States, updated through 11:28 AM CT today.
- Summaries are compact (370 to 776 characters) and often keep uncertainty words, such as "alleged" in the Bihar-UP voter story and "at least" in death tolls.
- Some summaries present both sides, for example press freedom versus national security in the Khyber story, and defenders versus critics in the Argentina recession story.
- Every story has a stable public URL of the form `https://x.com/i/trending/{id}`.

### Could Help Many

- Primary-source links and a clear source list would let readers, journalists, and other AIs check a story quickly.
- Stories in the reader's own language, with the original-language posts kept, would serve the many people who post in languages other than English.
- User control over the panel would let people who want news see it where they want, and people who do not want it remove it.

### Transformative for the Human Spirit and Survival

- Disaster stories today (Ecuador, Peru, Paraguay, DR Congo, Gaza winter) are exactly the kind of fast local reports that save lives when they are tied to official warnings, shelter information, and earlier updates.
- If each fleeting story were attached to a durable, openly addressed "global open topic" (for example flood and landslide early warning, research integrity, press freedom), the day's posts would accumulate into a record that people and AIs can check and build on, instead of disappearing when the story drops off the list.

## 5. Engineering recommendations for X and Grok

### 5.1 User-controlled panels and a panel catalog

- Let each person move "Today's News" (left, right, top, bottom, or its own page), resize it, collapse it, close it, and turn it off, and remember that choice across devices.
- Offer the same controls for "What's Happening", "Who to Follow", and sport panels such as NFL, which Richard reports can only be closed, not removed.
- Add a panel catalog: one visible list of all available panels (news by topic, local weather and disaster alerts, science, health, languages, Lists, Communities, Articles) where a person can add, remove, and order panels.
- Let people choose news topics, regions, and languages for the panel, and show whether the list is personalized.

### 5.2 Show what Grok did and why

- On each story, add a short provenance note: number of posts grouped, number of distinct posts and distinct accounts, time first seen, time last updated, and the reason it is shown (for example trending in your region, or matches a topic you follow).
- Keep a revision history of headline, hook, and summary, with times in the reader's time zone.
- Mark which sentences rest on which posts, and flag claims that no listed post supports.
- Replace repeated post ids with distinct posts, and mark listed posts that are deleted, protected, or withheld.

### 5.3 Primary-source links

- For every official figure or named report in a summary, attach the primary source when one exists (agency release, official statement, paper, court record), labeled as primary, news outlet, or post on X.
- Show external links from the underlying posts in one source list, with the outlet name.

### 5.4 Multilingual and global reach

- Write each story in the languages of its underlying posts and of the reader, and keep links to the original-language posts.
- Let searches and the panel filter by language and country, and show the language mix of a story's posts.
- Give non-US regions their own news views rather than only worldwide or personalized lists.

### 5.5 Connect stories to durable "global open topics"

- Give continuing topics stable pages with a permanent address, a timeline of related stories, the primary sources, and corrections.
- Link each daily story to its topic page and to related stories, so disagreements such as 21 versus 22 deaths are visible and can be resolved.
- Offer an open, machine-readable export (for example a `#`-header TSV or JSON) of stories, sources, and topic links, so people and other AIs can archive and reuse them.

### 5.6 Access for outside tools and AIs

- Make single-story lookup available without a separate developer billing scope, or document clearly which lookup works, so archives and other AIs can fetch a story by id.
- Return the `keywords` field when requested, or remove it from the documented field list.

## 6. Suggestions for next steps

- Richard can compare this sample with what his own signed-in "Today's News" panel shows, since the panel itself could not be seen from here.
- A later pass could repeat the same 8 queries at another hour to see how stories and headlines change over the day.
- The dataset and this report were published to ImproveXandGrok on December 26, 2026, with Richard Collins's approval.
