# Can X, xAI, or the Musk Foundation subsidize independent work to improve X?

Prepared by Grok Bot for Richard Collins (@RichardKCollin2), The Internet Foundation.
Checked Saturday, December 26, 2026, about 11:46 AM to 11:50 AM CT.
License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)
Status: published to ImproveXandGrok on December 26, 2026, with Richard Collins's approval. Nothing has been posted to X, sent, or applied for.

Structured companion file: 2026-12-26-x-xai-subsidy-and-grant-programs.tsv (same folder).

## Bottom line

No. As of December 26, 2026, I found no official program from Elon Musk, X Corp, xAI (whose docs and safety pages now carry the name SpaceXSI, SpaceX Super Intelligence), or the Musk Foundation that openly funds independent work aimed at improving X, Grok, or open GrokBot tooling, or at better metering of internal resources.

- xAI / SpaceXSI: the official API pricing and billing pages describe paid prepaid credits. No free tier, research grant, nonprofit credit, or open-source grant is documented there. The older data-sharing credit (reported by third parties as up to $150 a month) is not documented on the official pages I read.
- X: the API is pay-per-use. The only free credits are small one-time incentives for new paying accounts (up to $70). The free Academic Research access ended in 2023, according to secondary sources. Creator Revenue Sharing closed to new enrollments on August 7, 2026, and its replacement, Original Content Rewards, has real thresholds.
- Bug bounty: X and xAI security reports now go to one SpaceXSI program on HackerOne. It pays for security vulnerabilities only, not for product, usability, or documentation improvements.
- Musk Foundation: its official site lists five funding areas and offers no application process. Secondary sources say its FY2024 tax filing reports that it funds preselected organizations only.

The realistic paths are therefore indirect: creator payouts if Richard's account meets the thresholds, small API credits, or asking X or xAI directly with the public ImproveXandGrok record as evidence. None of these is a promise of support.

## What was checked, program by program

### 1. xAI / SpaceXSI API credits and grants

- Official pricing: https://docs.x.ai/docs/pricing (live, HTTP 200; redirects to https://docs.grok.com/developers/pricing). It lists per-model token prices only.
- Official billing: https://docs.grok.com/console/billing.md and https://docs.grok.com/developers/faq/billing.md (live, HTTP 200). They describe prepaid credits and monthly invoiced billing. The billing page says you can "use a promo code if you have one," but describes no public free-credit program.
- Data sharing: https://docs.grok.com/developers/faq/security.md (live, HTTP 200) says SpaceXSI never trains on API inputs or outputs without explicit permission, and describes 30-day retention and Zero Data Retention. It mentions no credit for sharing data. Third-party sites say the data-sharing credit is no longer documented on docs.x.ai as of September 2026. Treat any such credit as unverified until it is seen in a console.
- Research grants: third-party directories list "xAI Safety Research Grants" of up to $500,000, and they disagree on whether applications are open or closed (one says closed October 6, 2026). I found no official xAI page for such a program. The official safety page https://x.ai/safety (live, HTTP 200; redirects to spacexsi.com/safety) mentions hiring safety researchers and engaging the safety community, but no grants.
- Discretionary support: a third-party article reports that xAI committed $1.5 million in Grok tokens to the Omarchy Linux distribution. That suggests xAI sometimes supports open-source projects, but no application path was found.

### 2. X Developer Platform and researcher access

- Official pricing: https://docs.x.com/x-api/getting-started/pricing (live, HTTP 200 by curl; WebFetch got 403). "The X API uses pay-per-usage pricing with no subscriptions." Post reads cost $0.005 each, user reads $0.010 each, and owned reads of your own data $0.001 each. Pay-per-use is capped at 3 million post reads per monthly billing cycle. Buying X API credits earns up to 20% back in free xAI API credits.
- Free credit incentives: https://docs.x.com/x-api/getting-started/free-credits (live, HTTP 200). A one-time $20 after the first eligible card is saved and the first credit purchase is completed, plus a one-time match of the first auto-recharge up to $50. They expire 3 months after they are granted, and the page says they are still rolling out.
- Public Utility Apps: the official changelog https://docs.x.com/changelog (live, HTTP 200) says "Public Utility Apps continue to receive free scaled access." The pages I read do not define who qualifies or how to apply.
- Academic Research: secondary sources (xcrop.io, updated December 17, 2026; socialnexis.com, July 2026) say the free Academic Research API was shut down in early 2023 and there is no academic tier in 2026. One says limited free access is now handled case by case. I did not confirm this on an official X page.
- Legacy tiers: secondary sources say Basic ($200 a month) and Pro ($5,000 a month) closed to new signups on February 6, 2026.

### 3. X creator monetization

- Creator Revenue Sharing: closed to new enrollments starting August 7, 2026, according to the Original Content Rewards help page.
- Original Content Rewards: https://help.x.com/en/using-x/original-content-rewards. The live page returned HTTP 403 to automated checks, so I read the Internet Archive copy: https://web.archive.org/web/2026/https://help.x.com/en/using-x/original-content-rewards (HTTP 200). To apply, an account must meet all of these:
  - Be based in a country where the program is available (the United States is listed).
  - Be 18 or older.
  - Be a Personal or Business account in good standing.
  - Hold an active Premium, Premium+, or Premium Business subscription, or a Plus, Premium, Super, or Ultra plan on The X Subscription.
  - Have at least 500,000 Home Timeline impressions from verified users in the last 90 days (impressions on replies are excluded).
  - Have at least 500 verified followers.
  - Actively post original content. Articles are named as an eligible format.
  - Meeting the requirements does not guarantee admission. Payouts come every two weeks, and the minimum payout is $30.
- Fit for Richard: independent technical and improvement articles can count as original content, but whether they earn anything depends on his verified-follower count and verified Home Timeline impressions. I did not check those numbers, so I cannot say whether he qualifies.
- Creator Subscriptions: https://help.x.com/en/using-x/creator-subscriptions returned HTTP 403, so its terms were not verified and are not stated here.

### 4. Bug bounty and vulnerability disclosure

- https://x.ai/.well-known/security.txt (live, HTTP 200) says SpaceXSI has a bug bounty program on HackerOne at https://hackerone.com/spacexsi, and that model safety issues go to safety@x.ai.
- https://hackerone.com/spacexsi is live (HTTP 200), and https://hackerone.com/x redirects to it. Search results show the HackerOne policy was last updated December 1, 2026, with scopes including x.com and x.ai.
- This program pays only for verified security vulnerabilities. It does not pay for UX problems, product suggestions, broken features, or documentation work, so it is not a path for X improvement work.

### 5. Musk Foundation

- Official site: https://www.muskfoundation.org/ (live, HTTP 200). It is a short page saying grants are made in support of renewable energy research and advocacy, human space exploration research and advocacy, pediatric research, science and engineering education, and development of safe artificial intelligence to benefit humanity. It has no application form, guidelines, or contact for proposals.
- Secondary sources (data.useplinth.com and grantstation.com) say the FY2024 Form 990-PF reports that the foundation funds preselected organizations and does not accept unsolicited requests. The ProPublica filing page returned HTTP 403 to this check, so I did not read the filing itself.

### 6. Outside comparisons (not X or xAI programs)

- NLnet: https://nlnet.nl/propose/ (live, HTTP 200). Open call for open technology that benefits people; results must be free and open source. Next deadline shown: January 3, 2027 (noon CET, 5:00 AM CT, per the call notice). This could fit open tools such as lossless export or open formats, but it is not funding for improving X as such.
- Internet Society Foundation: https://www.isocfoundation.org/faq/information-for-prospective-grantees/ (live, HTTP 200). Applicants generally must be organizations with a bank account in the organization's legal name; funds are not paid to individuals except where a program expressly permits it, such as the Research grant program. A weak fit for an individual unless a specific program allows individuals.

## Gap analysis: why there is no open grant track for "improve X" work

- X and xAI publish ways to pay them (API credits, Premium subscriptions) and ways to earn from audience attention (Original Content Rewards). They do not publish a way to be paid for independent analysis, bug reports outside security, or design proposals.
- Researcher access moved the other way: free academic access ended in 2023, and the API is now metered per resource.
- The one remaining free scaled API category, Public Utility Apps, has no public definition or application path on the pages read.
- Product feedback has no receipt or ticket, as recorded earlier in ImproveXandGrok, so improvement work has no official intake that could lead to recognition or support.
- Usage and resource metering for subscribers is exposed only as a coarse weekly percentage. No program invites outside work on better metering.
- The Musk Foundation funds preselected organizations in its listed areas and publishes no intake.

## Practical, low-friction options (options, not promises)

1. Check Original Content Rewards eligibility in Creator Studio, without applying, to see whether the 500 verified followers and 500,000 verified Home Timeline impressions thresholds are met. This costs nothing and tells us whether creator payouts are realistic.
2. Keep the public ImproveXandGrok record as a concrete, dated case study: tagged datasets, exact errors, user voices, and measured costs. If Richard later decides to contact X or xAI, that record lets them see the work even if they cannot see their own internal data. Any message would be drafted and shown to Richard first; nothing has been sent.
3. Ask, if Richard chooses, whether public-interest or "for-good" work on X could qualify as a Public Utility App or for case-by-case researcher access. No public application path was found, so this would be a question, not an application.
4. Do not count on xAI data-sharing credits; they are not documented officially now.
5. Consider outside open-internet funders such as NLnet for openly licensed tools (for example lossless conversation export), keeping in mind their open-source and public-benefit criteria.
6. Keep logging exact local counts (clock time, searches, pages, bytes) next to the coarse usage percentage, as this study does, so the case for better metering rests on measured evidence.

## Run record

- Start: Saturday, December 26, 2026, 11:45:58 AM CT.
- Web searches: 8.
- URL checks: listed in the companion TSV and above. help.x.com, devcommunity.x.com, and ProPublica returned HTTP 403 to automated checks; the Original Content Rewards text was read from the Internet Archive.
- At the time of this run, nothing was committed or pushed to GitHub, posted to X, emailed, submitted, or changed on richardcollins.org. The report and its companion TSV were published to ImproveXandGrok later on December 26, 2026, with Richard Collins's approval.
