#!/usr/bin/env node
/*
 * build-viewer.js - writes index.html with embedded copies of the node TSV files.
 * License: MIT (https://opensource.org/license/mit)
 * No packages, no build tools. Usage (from the improvement-node folder): node build-viewer.js
 *
 * Reads viewer-template.html and every data/*.tsv listed below, and writes index.html
 * with the TSV text embedded as JSON inside <script type="application/json" id="embedded-tsv">.
 * Over HTTPS, index.html still tries to load the live ./data/ files first; the embedded
 * copies are the fallback, and they make index.html work when opened directly from disk (file://).
 * Run this again whenever a data/*.tsv file changes.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const root = __dirname;
const FILES = ["issues-registry", "x-grok-grokbot-comparison", "task-cost-log", "cost-profiles", "working-patterns", "open-clues"];
const template = fs.readFileSync(path.join(root, "viewer-template.html"), "utf8");
const embedded = {};
for (const name of FILES) {
  embedded[name] = fs.readFileSync(path.join(root, "data", name + ".tsv"), "utf8");
}
// Escape "<" so no TSV text can close the script element.
const json = JSON.stringify(embedded).replace(/</g, "\\u003c");
const start = "<!-- EMBEDDED-DATA-START -->";
const end = "<!-- EMBEDDED-DATA-END -->";
const a = template.indexOf(start);
const b = template.indexOf(end);
if (a < 0 || b < 0) { console.error("Template markers not found"); process.exit(1); }
const stamp = "<!-- embedded copies generated " + new Date().toISOString() + " by build-viewer.js -->";
const out = template.slice(0, a + start.length) + "\n" + stamp + "\n<script type=\"application/json\" id=\"embedded-tsv\">" + json + "</script>\n" + template.slice(b);
fs.writeFileSync(path.join(root, "index.html"), out);
console.log("wrote index.html bytes=" + Buffer.byteLength(out) + " embedded_files=" + FILES.length + " embedded_bytes=" + Buffer.byteLength(json));
