#!/usr/bin/env node
/*
 * url-health-check.js - checks HTTP status of evidence URLs listed in TSV files.
 * License: MIT (https://opensource.org/license/mit)
 * No packages. Needs Node.js 18+ (built-in fetch).
 * Usage: node profiler/url-health-check.js [--hosts docs.x.com,grok.com] [--limit 40] file.tsv ...
 *
 * Collects distinct https:// URLs from the given files, optionally keeps only certain hosts,
 * sends a GET with a 20 second timeout, and prints: status, final URL, bytes, milliseconds, URL.
 * It only reads public pages. A 403 means the site refused this automated request, not that the page is gone.
 */
"use strict";
const fs = require("fs");
const args = process.argv.slice(2);
let hosts = null, limit = 40;
const files = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--hosts") hosts = args[++i].split(",");
  else if (args[i] === "--limit") limit = Number(args[++i]);
  else files.push(args[i]);
}
const urls = [];
const seen = new Set();
for (const f of files) {
  const text = fs.readFileSync(f, "utf8");
  for (const m of text.match(/https:\/\/[^\s;|)"']+/g) || []) {
    const u = m.replace(/[.,]+$/, "");
    if (seen.has(u)) continue;
    seen.add(u);
    if (hosts && !hosts.some(h => { try { return new URL(u).hostname === h; } catch (e) { return false; } })) continue;
    urls.push(u);
  }
}
const todo = urls.slice(0, limit);
(async () => {
  const counts = {};
  for (const u of todo) {
    const t0 = Date.now();
    let status = "ERR", bytes = 0, finalUrl = u;
    try {
      const r = await fetch(u, { redirect: "follow", signal: AbortSignal.timeout(20000), headers: { "user-agent": "Mozilla/5.0 (ImprovementNode url-health-check)" } });
      status = String(r.status);
      finalUrl = r.url;
      bytes = (await r.arrayBuffer()).byteLength;
    } catch (e) {
      status = "ERR:" + (e && e.name ? e.name : "error");
    }
    counts[status] = (counts[status] || 0) + 1;
    console.log([status, finalUrl, bytes, Date.now() - t0, u].join("\t"));
  }
  console.log("SUMMARY\tchecked=" + todo.length + "\tdistinct_matching=" + urls.length + "\t" + Object.keys(counts).map(k => k + "=" + counts[k]).join("\t"));
})();
