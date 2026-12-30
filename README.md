# Improve Grok on X.com and Grok.com

Permanent public record of Richard Collins's (@RichardKCollin2, The Internet Foundation) discussions, evidence, open-format inventories, and dated developer feedback on improving Grok, GrokBot, and conversation management across X.com and Grok.com.

All proposals and plans recorded here are plans and hopes, not promises or commitments. Text and data are shared under CC BY 4.0; code is under MIT.

## Complete GrokBot conversation archive (Dec 12 to Dec 17, 2026, 10:06 AM CT)

Every message from the start of this GrokBot thread through Dec 17, 2026, 10:06 AM CT is preserved verbatim across five continuous, non-overlapping parts (**157** messages from Richard Collins and **318** from Grok Bot, verified by `build_log.py` with zero gaps and zero overlaps). Every part also has an HTML-free copy under `conversations/x-article/` for pasting into the X Article Editor.

- [Complete thread index CSV](./conversations/thread-parts-index.csv) — self-describing `TIF-Delimited-Inventory-v0.1` index of all 5 parts
- [Part 1 (Dec 12, 6:19 PM to Dec 14, 9:40 AM CT)](./conversations/01-2026-12-12-to-2026-12-14-opening-grokbot-thread.md) — 32 Richard / 76 Grok Bot messages: lossless X articles, GitHub workflow, and working rules
- [Part 2 (Dec 14, 9:48 AM to Dec 15, 2:02 PM CT)](./conversations/02-2026-12-14-to-2026-12-15-projects-republishing-surveys.md) — 53 Richard / 125 Grok Bot messages: projects setup, X Developer Account, lossless republishing, and starting Internet Surveys (note: preserves verbatim Dec 14–15 chat messages written prior to the Dec 16 no-Markdown-tables rule)
- [Part 3 (Dec 15, 2:09 PM to Dec 16, 10:11 AM CT)](./conversations/03-2026-12-15-to-2026-12-16-surveys-languages-markdown.md) — 37 Richard / 55 Grok Bot messages: Internet Surveys, Bangla alphabet, open translation resources, and Markdown/X Article Editor limits
- [Part 4 (Dec 16, 10:12 AM to Dec 17, 8:09 AM CT)](./conversations/04-2026-12-16-to-2026-12-17-history-ui-inventory-feedback.md) — 18 Richard / 35 Grok Bot messages: GrokBot on X, X Grok History UI change, non-JSON archival format, and Dec 16–17 developer feedback
- [Part 5 (Dec 17, 8:11 AM to Dec 17, 10:06 AM CT)](./conversations/05-2026-12-17-0810-to-1006-history-csv-categories-and-system-design.md) — 17 Richard / 27 Grok Bot messages: partial X Grok history CSV (1,860 rows), rich TSV export, sortable grid, work-purpose categories, and unified GrokBot system design

## Dated developer feedback records and screenshot evidence

Because the product feedback channel returns no receipt ID or acknowledgement, every submission is archived here verbatim with its exact Central Time timestamp:

- [Dec 16, 2026 (11:15:06 AM CST) — GrokBot on X, conversation manager, and AI cleanup](./feedback/2026-12-16-feedback-grokbot-on-x-and-conversation-manager.md)
- [Dec 17, 2026 (8:00:35 AM CST) — X Grok History pull-down regression, GrokBot attachment bugs, and independent receipts](./feedback/2026-12-17-feedback-x-grok-history-and-grokbot-attachments.md)
- [Dec 17, 2026 (9:10:22 AM CST) — Zero-loss transition, rich TSV export, sortable history grid, and work-purpose categories (A/B/C)](./feedback/2026-12-17-feedback-rich-tsv-history-grid-and-categories.md)
- [Screenshot evidence (Dec 17, 2026, 7:43 AM CT)](./feedback/Screenshot%20From%202026-12-17%2007-43-37.png) — `x.com/i/grok` History pull-down with truncated titles, month/day-only dates, and no export controls

## Open-format inventories (no JSON)

- [AI Conversations Inventory CSV](./inventory/ai-conversations-inventory.csv) — verified GrokBot conversation logs
- [Partial X Grok History CSV (1,860 rows, Sep 27, 2025 to Dec 16, 2026)](./inventory/x-grok-history-2026-12-17-partial.csv) — parsed by Python from a saved `grok.com/history` snapshot, with `#`-prefixed provenance and known limits

## GrokBot Improvement Node and studies (December 26, 2026)

On December 26, 2026, Grok Bot audited X, Grok and GrokBot from the outside and built an open GrokBot Improvement Node: shared, dated records of verified issues, comparisons, measured task costs, working patterns and open clues, so that later sessions and other AIs do not have to start from zero. Published with Richard Collins's approval. Data and text are CC BY 4.0; code is MIT. All plans and suggestions are plans and hopes, not promises.

- [GrokBot Improvement Node](./improvement-node/README.md) — overview, file index, and how to run the profiler and rebuild the viewer
- [Improvement Node viewer (plain HTML and JavaScript)](./improvement-node/index.html) — browse, filter and plan from the six datasets; works over HTTPS and directly from disk
- [X vs. Grok vs. GrokBot comparison and impact analysis](./improvement-node/2026-12-26-x-grok-grokbot-comparison-and-impact.md)
- Node datasets (`#`-header TSV): [issues registry (44 issues)](./improvement-node/data/issues-registry.tsv), [X vs. Grok vs. GrokBot comparison (15 capabilities)](./improvement-node/data/x-grok-grokbot-comparison.tsv), [task cost log (11 runs)](./improvement-node/data/task-cost-log.tsv), [cost profiles (9 profiles)](./improvement-node/data/cost-profiles.tsv), [working patterns (14 patterns)](./improvement-node/data/working-patterns.tsv), [open clues (12 clues)](./improvement-node/data/open-clues.tsv)
- [Machine-level task profiler source](./improvement-node/profiler/) — `measure-task.sh`, `measure-task.js`, `rusage-wait.c`, the TSV validator, dataset analysis and URL health check

Studies from the same day:

- [Improving how X and Grok handle Today's News](./studies/todays-news/2026-12-26-improving-x-todays-news-and-grok.md), with the [news story sample](./studies/todays-news/2026-12-26-x-todays-news-sample.tsv) and [user voices](./studies/todays-news/2026-12-26-x-todays-news-user-voices.tsv)
- [X and Grok systems review and Improvement Node blueprint](./studies/x-grok-systems-review/2026-12-26-x-grok-systems-and-improvement-node-blueprint.md), with the [surfaces inventory](./studies/x-grok-systems-review/2026-12-26-x-grok-surfaces-inventory.tsv)
- [Can X, xAI, or the Musk Foundation subsidize independent work to improve X?](./studies/x-xai-subsidy-research/2026-12-26-can-x-or-xai-subsidize-x-improvement-work.md), with the [programs checked](./studies/x-xai-subsidy-research/2026-12-26-x-xai-subsidy-and-grant-programs.tsv)
- ["Technology - Trending: Grok 4.7" deep analysis](./studies/grok-4-7-trend/2026-12-26-technology-trending-grok-4-7-deep-analysis.md), with the [sampled X posts](./studies/grok-4-7-trend/2026-12-26-grok-4-7-x-posts-sample.tsv), [wider-Internet sources](./studies/grok-4-7-trend/2026-12-26-grok-4-7-web-sources.tsv), [issues and opportunities](./studies/grok-4-7-trend/2026-12-26-grok-4-7-issues-and-opportunities.tsv), and [two 2000x800 graphics](./studies/grok-4-7-trend/assets/)
- [Organizing 50 real-time Earth websites from the @Jara2426 list](./studies/jara2426-50-earth-sites/2026-12-26-organizing-50-real-time-earth-sites.md), with the [50-site audit](./studies/jara2426-50-earth-sites/2026-12-26-jara2426-50-sites-audit.tsv), the [probe program](./studies/jara2426-50-earth-sites/probe_50_sites.py), and [two 2000x800 diagrams](./studies/jara2426-50-earth-sites/)
- [Grok history recovery (December 30, 2026)](./studies/grok-history-recovery/README.md): what the X archive holds about Grok conversations, saved texts, a purpose codebook, aggregate counts, and [tools](./tools/grok-history/README.md). Article: https://richardcollins.org/articles/grok-history-tools/
- [X as a Workplace and Sharing Place (December 30, 2026)](./studies/x-workplace/README.md): ten prioritized improvements for X, Grok and Grok Bot, with tests. Article: https://richardcollins.org/articles/x-workplace/
