#!/usr/bin/env node
/*
 * validate-tsv.js - checks #-header TSV files for the GrokBot Improvement Node.
 * License: MIT (https://opensource.org/license/mit)
 * No packages. Usage: node profiler/validate-tsv.js file1.tsv [file2.tsv ...]
 *
 * Checks for each file:
 *   - starts with #-prefixed metadata lines, including a license line
 *   - exactly one tab-separated column header row after the metadata
 *   - every data row has the same number of columns as the header
 *   - no empty value in the first column; no duplicate ids when the first column is an id column
 *     (its name is id or ends in _id). Other files, such as logs keyed by source type, may repeat it.
 *   - the "# rows:" metadata, if present, matches the data row count
 * Prints one line per file and exits 1 if any file fails.
 */
"use strict";
const fs = require("fs");
const files = process.argv.slice(2);
if (!files.length) { console.error("usage: node validate-tsv.js file.tsv ..."); process.exit(2); }
let failed = 0;
for (const f of files) {
  const text = fs.readFileSync(f, "utf8");
  const lines = text.split("\n");
  if (lines[lines.length - 1] === "") lines.pop();
  const problems = [];
  let i = 0;
  while (i < lines.length && lines[i].startsWith("#")) i++;
  const meta = lines.slice(0, i);
  if (!meta.length) problems.push("no # metadata header");
  if (!meta.some(l => /license:/i.test(l))) problems.push("no license line");
  if (i >= lines.length) problems.push("no column header");
  const header = (lines[i] || "").split("\t");
  const rows = lines.slice(i + 1).filter(l => l.length > 0);
  const ids = new Set();
  const checkIds = /(^id$|_id$|^id_)/i.test(header[0]);
  rows.forEach((l, k) => {
    const cells = l.split("\t");
    if (cells.length !== header.length) problems.push("row " + (k + 1) + " has " + cells.length + " columns, header has " + header.length);
    if (cells[0].startsWith("#")) problems.push("row " + (k + 1) + " looks like a comment");
    if (!cells[0].trim()) problems.push("row " + (k + 1) + " has empty first column");
    if (checkIds && ids.has(cells[0])) problems.push("duplicate id " + cells[0]);
    ids.add(cells[0]);
  });
  const rowsMeta = meta.map(l => l.match(/^#\s*rows:\s*(\d+)/)).find(Boolean);
  if (rowsMeta && Number(rowsMeta[1]) !== rows.length) problems.push("# rows: says " + rowsMeta[1] + " but found " + rows.length);
  const ok = problems.length === 0;
  if (!ok) failed++;
  console.log((ok ? "PASS" : "FAIL") + "\t" + f + "\tmetadata_lines=" + meta.length + "\tcolumns=" + header.length + "\tdata_rows=" + rows.length + "\tbytes=" + Buffer.byteLength(text) + (ok ? "" : "\t" + problems.join("; ")));
}
process.exit(failed ? 1 : 0);
