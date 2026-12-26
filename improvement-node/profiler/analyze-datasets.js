#!/usr/bin/env node
/*
 * analyze-datasets.js - text-analysis pass over the Improvement Node TSV datasets.
 * License: MIT (https://opensource.org/license/mit)
 * No packages. Usage: node profiler/analyze-datasets.js data/*.tsv
 *
 * For each file counts data rows, columns, words, URLs (https://...), and distinct URLs,
 * then totals across files. This is a real, repeatable analysis workload used as a
 * profiler benchmark.
 */
"use strict";
const fs = require("fs");
const files = process.argv.slice(2);
let totRows = 0, totWords = 0, totUrls = 0;
const allUrls = new Set();
for (const f of files) {
  const text = fs.readFileSync(f, "utf8");
  const lines = text.split("\n").filter(l => l.length && !l.startsWith("#"));
  const cols = lines.length ? lines[0].split("\t").length : 0;
  const rows = Math.max(0, lines.length - 1);
  const words = (text.match(/\S+/g) || []).length;
  const urls = text.match(/https?:\/\/[^\s;|)"']+/g) || [];
  urls.forEach(u => allUrls.add(u));
  totRows += rows; totWords += words; totUrls += urls.length;
  console.log(f + "\trows=" + rows + "\tcolumns=" + cols + "\twords=" + words + "\turls=" + urls.length);
}
console.log("TOTAL\tfiles=" + files.length + "\trows=" + totRows + "\twords=" + totWords + "\turls=" + totUrls + "\tdistinct_urls=" + allUrls.size);
