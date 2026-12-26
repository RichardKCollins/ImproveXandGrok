#!/usr/bin/env node
// build-posts-tsv.js - builds the Grok 4.7 X posts sample TSV from saved raw search results
// and the manual classification list. License: MIT.
"use strict";
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "raw");
const files = fs.readdirSync(dir).filter(f => f.endsWith(".json") && f !== "counts.json");
const posts = new Map();
let returned = 0;
for (const f of files) {
  const j = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
  const users = new Map(((j.includes && j.includes.users) || []).map(u => [u.id, u]));
  for (const p of j.data || []) {
    if (!p.id) continue;
    returned++;
    const u = users.get(p.author_id) || {};
    if (!posts.has(p.id)) posts.set(p.id, { p, u, slices: [f.replace(".json", "")] });
    else posts.get(p.id).slices.push(f.replace(".json", ""));
  }
}
const arr = [...posts.values()].sort((a, b) => (BigInt(b.p.id) > BigInt(a.p.id) ? 1 : -1));
const cls = new Map();
for (const line of fs.readFileSync(path.join(dir, "classification.txt"), "utf8").trim().split("\n")) {
  const [i, category, sentiment, ...rest] = line.split("|");
  cls.set(Number(i), { category, sentiment, claim: rest.join("|") });
}
const clean = s => String(s == null ? "" : s).replace(/[\t\r\n]+/g, " ").replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&amp;/g, "&").trim();
const ct = iso => new Date(new Date(iso).getTime() - 6 * 3600e3).toISOString().replace("T", " ").slice(0, 16) + " CT";
const norm = s => clean(s).toLowerCase().replace(/https?:\/\/\S+/g, "").replace(/[^a-z0-9\u00c0-\uffff]+/g, " ").trim();
const recentSlices = new Set(["broad-p1", "p2", "p3"]);
const rows = [];
const seenText = new Map();
arr.forEach((x, k) => {
  const i = k + 1;
  const p = x.p, u = x.u;
  const c = cls.get(i);
  if (!c) throw new Error("missing classification " + i);
  const text = (p.note_tweet && p.note_tweet.text) || (p.note_post && p.note_post.text) || p.text || "";
  const m = p.public_metrics || {};
  const handle = u.username || "i";
  const vt = u.verified_type || (u.verified ? "verified" : "none");
  const notes = [];
  notes.push("slices=" + x.slices.join(","));
  notes.push(x.slices.some(s => recentSlices.has(s)) ? "in_recent_trend_sample=yes" : "in_recent_trend_sample=no");
  if (/^RT @/.test(text)) notes.push("repost_returned_by_search");
  if (!/4\.7/.test(text)) notes.push("phrase_not_in_visible_text");
  if (p.lang) notes.push("lang=" + p.lang);
  const n = norm(text);
  if (n.length > 20) {
    if (seenText.has(n)) notes.push("duplicate_text_of=" + seenText.get(n));
    else seenText.set(n, p.id);
  }
  rows.push([
    p.id,
    "https://x.com/" + handle + "/status/" + p.id,
    ct(p.created_at),
    "@" + handle,
    vt,
    c.category,
    c.sentiment,
    clean(c.claim),
    m.like_count ?? "NA",
    m.retweet_count ?? "NA",
    m.reply_count ?? "NA",
    m.impression_count ?? "NA",
    notes.join("; ")
  ].join("\t"));
});
const header = [
  "# format: TIF-Improvement-Node-Registry-v0.1",
  "# title: Grok 4.7 trend study - sampled X posts",
  "# license: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)",
  "# owner: Richard Collins (@RichardKCollin2), The Internet Foundation",
  "# prepared_by: Grok Bot",
  "# created: 2026-12-26 America/Chicago (Central Time, UTC-6)",
  "# encoding: UTF-8",
  "# delimiter: tab",
  "# missing_value: NA means not measured, not known, or not applicable",
  "# rows: " + rows.length,
  "# scope: unique posts returned by 15 live X full-archive searches on Dec 26, 2026 between about 1:55 PM and 2:00 PM CT, covering the raw \"Grok 4.7\" search by recency (3 pages), relevancy, original posts only, official and @grok accounts, bugs and complaints, benchmarks and tests, community requests, posts about Grok 4.8 delays, and the September 2026 launch window",
  "# verification_note: post ids, timestamps, authors and engagement counts come from the X API search results saved in raw/. category, sentiment and key_claim are Grok Bot judgments from reading each post. Posts are user reports, not proof of model behavior. verified is the X verified_type (blue, business) or none. Engagement counts are as of retrieval on Dec 26, 2026.",
  "# columns:",
  "#   post_id = X post id",
  "#   url = full post URL",
  "#   created_at_ct = post time converted to Central Time (UTC-6)",
  "#   author_handle = author",
  "#   verified = X verified_type or none",
  "#   category = official_release|hands_on_test|bug_or_issue|limit_or_pricing|community_idea|hype_or_reaction|rumor_or_unverified|spam_or_promo",
  "#   sentiment = positive|mixed|negative|neutral toward Grok 4.7",
  "#   key_claim = short paraphrase of the post",
  "#   likes = like count",
  "#   reposts = repost count",
  "#   replies = reply count",
  "#   impressions = impression count",
  "#   notes = search slices, whether in the 3-page recent recency sample, repost flag, duplicate flag, language"
];
const cols = "post_id\turl\tcreated_at_ct\tauthor_handle\tverified\tcategory\tsentiment\tkey_claim\tlikes\treposts\treplies\timpressions\tnotes";
fs.writeFileSync(path.join(__dirname, "2026-12-26-grok-4-7-x-posts-sample.tsv"), header.join("\n") + "\n" + cols + "\n" + rows.join("\n") + "\n");
console.log("search_files=" + files.length + " returned_rows=" + returned + " unique_posts=" + arr.length);
