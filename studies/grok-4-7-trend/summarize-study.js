#!/usr/bin/env node
/*
 * summarize-study.js - reproducible counts for the Dec 26, 2026 Grok 4.7 trend study.
 * License: MIT (https://opensource.org/license/mit)
 * No packages. Reads the three #-header TSV files in this folder and prints exact counts,
 * shares, engagement totals, duplicate and noise rates, and recent-sample breakdowns.
 * Usage: node summarize-study.js [--json]
 */
"use strict";
const fs = require("fs");
const path = require("path");

function readTsv(file) {
  const lines = fs.readFileSync(path.join(__dirname, file), "utf8").split("\n");
  let i = 0;
  while (i < lines.length && lines[i].startsWith("#")) i++;
  const header = lines[i].split("\t");
  return lines.slice(i + 1).filter(l => l.length).map(l => {
    const c = l.split("\t");
    const o = {};
    header.forEach((h, k) => { o[h] = c[k]; });
    return o;
  });
}
const pct = (n, d) => d ? (100 * n / d).toFixed(1) + "%" : "NA";
const num = v => (v === "NA" || v === undefined || v === "") ? 0 : Number(v);

const posts = readTsv("2026-12-26-grok-4-7-x-posts-sample.tsv");
const web = readTsv("2026-12-26-grok-4-7-web-sources.tsv");
const items = readTsv("2026-12-26-grok-4-7-issues-and-opportunities.tsv");

function breakdown(rows, field) {
  const m = {};
  for (const r of rows) m[r[field]] = (m[r[field]] || 0) + 1;
  return Object.entries(m).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ value: k, count: v, share: pct(v, rows.length) }));
}
function engagement(rows) {
  const t = { likes: 0, reposts: 0, replies: 0, impressions: 0 };
  for (const r of rows) { t.likes += num(r.likes); t.reposts += num(r.reposts); t.replies += num(r.replies); t.impressions += num(r.impressions); }
  return t;
}
function group(rows, cats) { return rows.filter(r => cats.includes(r.category)); }

const recent = posts.filter(r => /in_recent_trend_sample=yes/.test(r.notes));
const noiseCats = ["hype_or_reaction", "rumor_or_unverified", "spam_or_promo"];
const signalCats = ["hands_on_test", "bug_or_issue", "limit_or_pricing", "community_idea"];
const dup = posts.filter(r => /duplicate_text_of=/.test(r.notes));
const reposts = posts.filter(r => /repost_returned_by_search/.test(r.notes));
const noPhrase = posts.filter(r => /phrase_not_in_visible_text/.test(r.notes));
const grokAcct = posts.filter(r => r.author_handle === "@grok");
const replies = posts.filter(r => false);

function summarize(rows, label) {
  const noise = group(rows, noiseCats).length;
  const signal = group(rows, signalCats).length;
  const official = group(rows, ["official_release"]).length;
  return {
    label, posts: rows.length,
    categories: breakdown(rows, "category"),
    sentiments: breakdown(rows, "sentiment"),
    noise_hype_rumor_spam: { count: noise, share: pct(noise, rows.length) },
    signal_tests_bugs_pricing_community: { count: signal, share: pct(signal, rows.length) },
    official_or_grok_account_statements: { count: official, share: pct(official, rows.length) },
    engagement: engagement(rows)
  };
}

const dates = posts.map(r => r.created_at_ct).sort();
const out = {
  all_sampled_unique_posts: summarize(posts, "all unique sampled posts"),
  recent_recency_sample: summarize(recent, "3-page recent recency sample (broad-p1, p2, p3)"),
  duplicates_exact_text: { count: dup.length, share: pct(dup.length, posts.length), ids: dup.map(r => r.post_id) },
  reposts_returned: { count: reposts.length, ids: reposts.map(r => r.post_id) },
  phrase_not_in_visible_text: { count: noPhrase.length, share: pct(noPhrase.length, posts.length) },
  posts_by_grok_account: grokAcct.length,
  date_range_ct: { oldest: dates[0], newest: dates[dates.length - 1] },
  engagement_by_category: breakdown(posts, "category").map(c => ({ category: c.value, ...engagement(posts.filter(r => r.category === c.value)) })),
  web_sources: { total: web.length, by_type: breakdown(web, "source_type"), by_access: breakdown(web, "access_status") },
  issues_and_opportunities: { total: items.length, by_type: breakdown(items, "item_type") }
};

if (process.argv.includes("--json")) { console.log(JSON.stringify(out, null, 2)); process.exit(0); }
function printSummary(s) {
  console.log("== " + s.label + ": " + s.posts + " posts");
  console.log("  categories:");
  for (const c of s.categories) console.log("    " + c.value + "\t" + c.count + "\t" + c.share);
  console.log("  sentiment:");
  for (const c of s.sentiments) console.log("    " + c.value + "\t" + c.count + "\t" + c.share);
  console.log("  hype/rumor/spam: " + s.noise_hype_rumor_spam.count + " (" + s.noise_hype_rumor_spam.share + ")");
  console.log("  tests/bugs/pricing/community: " + s.signal_tests_bugs_pricing_community.count + " (" + s.signal_tests_bugs_pricing_community.share + ")");
  console.log("  official_release: " + s.official_or_grok_account_statements.count + " (" + s.official_or_grok_account_statements.share + ")");
  console.log("  engagement: likes=" + s.engagement.likes + " reposts=" + s.engagement.reposts + " replies=" + s.engagement.replies + " impressions=" + s.engagement.impressions);
}
printSummary(out.all_sampled_unique_posts);
printSummary(out.recent_recency_sample);
console.log("== duplicates (exact normalized text): " + dup.length + " (" + out.duplicates_exact_text.share + ") " + dup.map(r => r.post_id).join(","));
console.log("== reposts returned despite -is:retweet or in official slices: " + reposts.length + " " + reposts.map(r => r.post_id).join(","));
console.log("== phrase '4.7' not in visible text: " + noPhrase.length + " (" + out.phrase_not_in_visible_text.share + ")");
console.log("== posts by @grok: " + grokAcct.length);
console.log("== date range: " + dates[0] + " to " + dates[dates.length - 1]);
console.log("== engagement by category:");
for (const e of out.engagement_by_category) console.log("    " + e.category + "\tlikes=" + e.likes + "\treposts=" + e.reposts + "\treplies=" + e.replies + "\timpressions=" + e.impressions);
console.log("== web sources: " + web.length);
for (const c of out.web_sources.by_type) console.log("    " + c.value + "\t" + c.count);
for (const c of out.web_sources.by_access) console.log("    access " + c.value + "\t" + c.count);
console.log("== issues and opportunities: " + items.length);
for (const c of out.issues_and_opportunities.by_type) console.log("    " + c.value + "\t" + c.count);
