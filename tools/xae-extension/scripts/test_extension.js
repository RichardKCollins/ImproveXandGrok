#!/usr/bin/env node
/* test_extension.js - tests for XAE Lossless Capture & Converter, version 1.0.0.
   Run from anywhere:  node tools/xae-extension/scripts/test_extension.js
   Needs: Node.js, Python 3, and Google Chrome (google-chrome) for the page-capture tests,
   which run the real selectors.js, checkin.js and content.js against fixture pages in headless Chrome.
   Pure Node.js standard library; no npm packages.
   Exit code 0 = all tests passed; 1 = at least one failed. */
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const crypto = require("crypto");
const { spawnSync } = require("child_process");

const ROOT = path.dirname(__dirname);
const SRC = path.join(ROOT, "src");
const core = require(path.join(SRC, "vendor", "xae-core.js"));
const parsers = require(path.join(SRC, "vendor", "parsers.js"));
const S = require(path.join(SRC, "selectors.js"));
const C = require(path.join(SRC, "checkin.js"));

let passed = 0, failed = 0;
function ok(cond, name, detail) {
  if (cond) { passed++; console.log("PASS  " + name); }
  else { failed++; console.log("FAIL  " + name + (detail ? "  -- " + detail : "")); }
}
const sha256 = (b) => crypto.createHash("sha256").update(b).digest("hex");
const sha512 = (b) => crypto.createHash("sha512").update(b).digest("hex");

/* ------------------------------------------------ fixture pages */
const GEMINI = (extra) => `<!DOCTYPE html><html><head><title>Gemini</title><meta name="csrf-token" content="SECRET1"><script>var t="SECRET2";</script></head>
<body><chat-window><infinite-scroller>
<user-query><div class="query-text">What is a lossless archive?</div></user-query>
<model-response><div class="markdown"><p>A lossless archive keeps <strong>every byte</strong> exactly as captured.</p><ul><li>Digests</li><li>Provenance</li></ul></div></model-response>
<user-query><div class="query-text">Give a short list.</div></user-query>
<model-response><div class="markdown"><p>Two items:</p><ol><li>First</li><li>Second</li></ol><p>Authorization: Bearer abcDEF123._-xyz</p><input type="password" value="SECRET3"><div nonce="SECRET4" data-token="SECRET5">nonce holder</div><noscript>SECRET6</noscript></div></model-response>
${extra || ""}
</infinite-scroller></chat-window></body></html>`;

const CHATGPT = `<!DOCTYPE html><html><head><title>ChatGPT</title></head><body><main>
<article><div data-message-author-role="user"><div>Explain check-in bundles.</div></div></article>
<article><div data-message-author-role="assistant"><div class="markdown"><p>A check-in bundle holds the capture and its provenance.</p></div></div></article>
</main></body></html>`;

const AIMODE = `<!DOCTYPE html><html><head><title>AI Mode</title></head><body><div id="center_col"><div data-subtree="aimc">
<div data-scope-id="turn" data-turn-role="user"><p>What is a TSV manifest?</p></div>
<div data-scope-id="turn" data-turn-role="assistant"><p>A tab-separated list of files with their digests.</p></div>
</div></div></body></html>`;

const GENERIC = `<!DOCTYPE html><html><head><title>Changed markup</title></head><body><main><div class="thread"><p>Some question text</p><p>Some long answer prose that a generic scraper might grab.</p></div></main></body></html>`;

/* ----------------------------------------- headless Chrome runner */
function findChrome() {
  for (const c of ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser"]) {
    const r = spawnSync("which", [c], { encoding: "utf8" });
    if (r.status === 0 && r.stdout.trim()) return r.stdout.trim();
  }
  return null;
}
const CHROME = findChrome();

function runInChrome(tmp, name, pageHtml, url) {
  // Loads the fixture page plus selectors.js, checkin.js, content.js, runs XAEContent.capture with the given URL,
  // and writes the JSON result into <pre id="xae-test-result">.
  const dir = fs.mkdtempSync(path.join(tmp, "page-"));
  for (const f of ["selectors.js", "checkin.js", "content.js"]) fs.copyFileSync(path.join(SRC, f), path.join(dir, f));
  const inject = `<script src="selectors.js"></script><script src="checkin.js"></script><script src="content.js"></script>
<script>
XAEContent.capture({url: ${JSON.stringify(url)}, settleMs: 20, stepWaitMs: 5}).then(function (r) {
  var p = document.createElement("pre"); p.id = "xae-test-result"; p.textContent = JSON.stringify(r); document.body.appendChild(p);
}, function (e) {
  var p = document.createElement("pre"); p.id = "xae-test-result"; p.textContent = JSON.stringify({error: String(e && e.stack || e)}); document.body.appendChild(p);
});
</script>`;
  fs.writeFileSync(path.join(dir, "index.html"), pageHtml.replace("</body>", inject + "</body>"));
  const r = spawnSync(CHROME, ["--headless=new", "--no-sandbox", "--disable-gpu",
    "--virtual-time-budget=4000", "--dump-dom", "file://" + path.join(dir, "index.html")], { encoding: "utf8", timeout: 60000, maxBuffer: 64 * 1024 * 1024 });
  const m = /<pre id="xae-test-result">([\s\S]*?)<\/pre>/.exec(r.stdout || "");
  if (!m) throw new Error("no result from headless Chrome for " + name + " (status " + r.status + "): " + String(r.stderr).slice(0, 400));
  const text = m[1].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
  return JSON.parse(text);
}

/* --------------------------------------------------------- tests */

/* ================================================================
   Version 1.1.0: multi-AI DOM-to-Markdown export (src/md-export.js) and the standalone console script.
   ================================================================ */
const MX = require(path.join(SRC, "md-export.js"));
const FIXTURES = path.join(__dirname, "fixtures");
const REAL_AIMODE_MD = process.env.XAE_REAL_AIMODE_MD || "";

function runExportInChrome(tmp, name, fixtureFile, url, mode) {
  const dir = fs.mkdtempSync(path.join(tmp, "md-"));
  fs.copyFileSync(path.join(SRC, "md-export.js"), path.join(dir, "md-export.js"));
  const inject = `<script src="md-export.js"></script><script>
XAEMarkdownExport.exportDocument({url: ${JSON.stringify(url)}, mode: ${JSON.stringify(mode || "archive")}, via: "Chrome extension", now: new Date("2026-12-23T18:30:00-06:00"), timeZone: "America/Chicago"}).then(function (r) {
  var p = document.createElement("pre"); p.id = "xae-test-result"; p.textContent = JSON.stringify({md: r.markdown, filename: r.filename, platform: r.platform, title: r.title, u: r.userTurns, a: r.assistantTurns, counts: r.counts, stats: r.stats, report: r.report, warnings: r.warnings}); document.body.appendChild(p);
}, function (e) {
  var p = document.createElement("pre"); p.id = "xae-test-result"; p.textContent = JSON.stringify({error: String(e && e.stack || e)}); document.body.appendChild(p);
});
</script>`;
  const html = fs.readFileSync(path.join(FIXTURES, fixtureFile), "utf8");
  fs.writeFileSync(path.join(dir, "index.html"), html.replace("</body>", inject + "</body>"));
  return dumpResult(dir, name);
}

function runConsoleInChrome(tmp, name, fixtureFile, answers) {
  const dir = fs.mkdtempSync(path.join(tmp, "con-"));
  fs.copyFileSync(path.join(ROOT, "console", "export-ai-conversation.js"), path.join(dir, "console.js"));
  const inject = `<script>
window.__answers = ${JSON.stringify(answers)}; window.__prompts = []; window.__dl = null;
window.prompt = function (msg, def) { window.__prompts.push({msg: msg, def: def}); return window.__answers.length ? window.__answers.shift() : null; };
function done() { var p = document.createElement("pre"); p.id = "xae-test-result"; p.textContent = JSON.stringify({dl: window.__dl, prompts: window.__prompts}); document.body.appendChild(p); }
HTMLAnchorElement.prototype.click = function () { var nm = this.download; fetch(this.href).then(function (r) { return r.text(); }).then(function (t) { window.__dl = {name: nm, text: t}; done(); }); };
</script><script src="console.js"></script><script>setTimeout(function () { if (!document.getElementById("xae-test-result")) done(); }, 1500);</script>`;
  const html = fs.readFileSync(path.join(FIXTURES, fixtureFile), "utf8");
  fs.writeFileSync(path.join(dir, "index.html"), html.replace("</body>", inject + "</body>"));
  return dumpResult(dir, name);
}

function dumpResult(dir, name) {
  const r = spawnSync(CHROME, ["--headless=new", "--no-sandbox", "--disable-gpu",
    "--virtual-time-budget=6000", "--dump-dom", "file://" + path.join(dir, "index.html")], { encoding: "utf8", timeout: 60000, maxBuffer: 64 * 1024 * 1024 });
  const m = /<pre id="xae-test-result">([\s\S]*?)<\/pre>/.exec(r.stdout || "");
  if (!m) throw new Error("no result from headless Chrome for " + name + " (status " + r.status + "): " + String(r.stderr).slice(0, 400));
  const text = m[1].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
  return JSON.parse(text);
}

function bodyOf(md) {
  const a = md.indexOf(MX.BODY_BEGIN + "\n"), b = md.indexOf("\n" + MX.BODY_END);
  return md.slice(a + MX.BODY_BEGIN.length + 1, b + 1);
}
function outsideFences(md) {
  let inF = false; const out = [];
  for (const l of md.split("\n")) { if (/^\s*`{3,}/.test(l)) { inF = !inF; out.push(l); continue; } out.push(inF ? "" : l); }
  return out.join("\n");
}

async function markdownTests(tmp) {
  console.log("== 10. Markdown export: platform detection and file names ==");
  ok(MX.detectPlatform("https://gemini.google.com/app/x") === "gemini", "detect gemini.google.com -> gemini");
  ok(MX.detectPlatform("https://www.google.com/search?q=x&udm=50") === "aimode", "detect Google Search AI Mode (udm=50) -> aimode");
  ok(MX.detectPlatform("https://chatgpt.com/c/1") === "chatgpt", "detect chatgpt.com -> chatgpt");
  ok(MX.detectPlatform("https://grok.com/chat/1") === "grok" && MX.detectPlatform("https://x.com/i/grok?conversation=1") === "grok", "detect grok.com and x.com/i/grok -> grok");
  ok(MX.detectPlatform("https://example.com/") === "generic" && MX.detectPlatform("https://x.com/home") === "generic", "other pages -> generic fallback");
  ok(MX.defaultFilename("Sounds of all languages", "aimode", "2026-12-23") === "ai-mode-sounds-of-all-languages-2026-12-23.md", "default file name is a clean slug plus date", MX.defaultFilename("Sounds of all languages", "aimode", "2026-12-23"));
  ok(MX.cleanFilename("a/b:c*d", "x.md") === "a-b-c-d.md" && MX.cleanFilename("", "fallback.md") === "fallback.md", "file name is cleaned of characters not allowed in file names, .md added");
  const ti = MX.timeInfo(new Date("2026-12-24T00:30:00Z"), "America/Chicago");
  ok(ti.utc === "2026-12-24T00:30:00Z" && ti.local === "2026-12-23 18:30:00" && ti.offset === "UTC-06:00" && ti.abbr === "CST", "timestamp shows UTC and America/Chicago local time with offset", JSON.stringify(ti));

  if (!CHROME) { ok(false, "Google Chrome found for Markdown export tests"); return; }

  console.log("== 11. Google Search AI Mode DOM export (Full Archive) ==");
  const aa = runExportInChrome(tmp, "aimode-archive", "aimode.html", "https://www.google.com/search?q=sounds&udm=50", "archive");
  ok(!aa.error && aa.platform === "aimode", "AI Mode fixture detected as aimode", aa.error);
  const ab = bodyOf(aa.md);
  const av = await MX.verifyExport(aa.md);
  ok(av.ok && av.sha256 === sha256(Buffer.from(ab, "utf8")) && av.sha512 === sha512(Buffer.from(ab, "utf8")), "provenance body SHA-256 and SHA-512 match the body and Node crypto");
  ok(/^# source_url: https:\/\/www\.google\.com\/search\?q=sounds&udm=50$/m.test(aa.md) && /^# platform: Google Search AI Mode \(aimode\)$/m.test(aa.md) && /^# conversation_title: Sounds of all languages$/m.test(aa.md), "provenance header: source URL, platform, title");
  ok(/^# captured_utc: 2026-12-24T00:30:00Z$/m.test(aa.md) && /^# captured_local: 2026-12-23 18:30:00 CST \(America\/Chicago, UTC-06:00\)$/m.test(aa.md), "provenance header: UTC and America/Chicago local time");
  ok(/^# selector_version: aimode-md-v2$/m.test(aa.md) && /^# exporter: XAE Lossless Capture & Converter 1\.1\.0 \(Chrome extension\)$/m.test(aa.md) && /^# turns_user: 2$/m.test(aa.md) && /^# turns_assistant: 2$/m.test(aa.md) && /^# raw_dom_bytes: \d+$/m.test(aa.md) && /^# markdown_body_bytes: \d+$/m.test(aa.md), "provenance header: exporter and selector version, turn counts, byte counts");
  ok(aa.filename === "ai-mode-sounds-of-all-languages-2026-12-23.md", "suggested file name from the conversation title and date", aa.filename);
  ok(!/Skip to|Notebooks|^Recent$|^Settings$/m.test(ab), "AI Mode page chrome (Skip to ..., Notebooks, Recent, Settings) removed");
  ok(!/Microphone/.test(ab), "bottom composer chrome (Microphone) removed");
  ok(!/Use code with caution/.test(ab), "'Use code with caution.' removed");
  ok(/\n```bash\naplay "sounds\.wav"\n```/.test(ab) && !/\nbash\n\n```/.test(ab), "code language label 'bash' moved into the opening fence");
  ok(/\n```python\nprint\(1\)\n```/.test(ab), "code language from class language-python kept");
  ok(/\[youtube\.com\]\(https:\/\/www\.youtube\.com\/watch\?v=9uZam0ubq-Y\)/.test(ab), "empty-label link given the hostname");
  ok(/\[IPA Charts with Audio\]\(https:\/\/jbdowse\.com\/ipa\/\)/.test(ab) && /\[Example title\]\(https:\/\/example\.org\/t\)/.test(ab), "empty-label links given aria-label and title");
  ok(!/\[\]\(/.test(ab), "no empty-label links left");
  ok(/## You said: It is doing it\. I should have told it I do not have a GPU\./.test(ab) && aa.report.user_headers_reconstructed === 1, "missing user-turn header rebuilt before a reply whose <h2> is missing");
  ok(/!\[IPA chart\]\(https:\/\/example\.org\/chart\.png\)/.test(ab), "<img> kept with alt and src");
  ok(/!\[tiny\]\(data:image\/png;base64,iVBORw0KGgo=\) \(inline data: image/.test(ab) && /blob: image; only valid/.test(ab), "data: and blob: images kept and noted");
  ok(/\[Embedded iframe: demo https:\/\/example\.org\/embed\]/.test(ab) && aa.stats.iframes === 1 && aa.stats.svg_skipped === 1, "iframe recorded as a note; SVG icon counted as skipped");
  ok(/\| Tool \| Languages \|/.test(ab) && /\| --- \| --- \|/.test(ab), "Full Archive mode keeps the Markdown table");
  ok(/# Capture notes and audit trail/.test(aa.md) && /Images found in the page: 3 \(inline data: 1, blob: 1/.test(aa.md) && /Warnings and exceptions:/.test(aa.md) && /blob: URL that stops working/.test(aa.md), "capture notes list counts and warnings");
  ok(aa.md.indexOf("# Capture notes and audit trail") > aa.md.indexOf(MX.BODY_END), "capture notes come after the conversation body");

  console.log("== 12. Google Search AI Mode DOM export (XAE-Safe) ==");
  const ax = runExportInChrome(tmp, "aimode-xae", "aimode.html", "https://www.google.com/search?q=sounds&udm=50", "xae");
  const xb = bodyOf(ax.md);
  ok(/# export_mode: xae-safe/.test(ax.md) && !/^\s*\|/m.test(outsideFences(xb)), "XAE-Safe mode leaves no Markdown pipe table lines");
  ok(/Table 1 \(converted from a table to a list for X Article Editor\):/.test(xb) && /- Row 1 \(Tool: Piper\):\n  - Languages: 50/.test(xb) && /- Row 2 \(Tool: MMS\):\n  - Languages: 1,107/.test(xb), "XAE-Safe mode rewrites the table as lists", xb.slice(0, 300));
  ok((await MX.verifyExport(ax.md)).ok, "XAE-Safe export digests verify");

  console.log("== 13. Gemini, ChatGPT, Grok and generic fallback ==");
  const gm = runExportInChrome(tmp, "gemini", "gemini.html", "https://gemini.google.com/app/abc", "archive");
  const gb = bodyOf(gm.md);
  ok(gm.platform === "gemini" && gm.u === 2 && gm.a === 2, "Gemini: detected, 2 user and 2 assistant turns", gm.platform + " " + gm.u + "/" + gm.a);
  ok(/## User, turn 1\n\nWhat is a lossless archive\?/.test(gb) && /## Assistant \(Gemini\), turn 1/.test(gb) && /\*\*every byte\*\*/.test(gb) && /1\. First\n2\. Second/.test(gb) && /> Quoted text/.test(gb), "Gemini: speaker headings, bold, numbered list, quote");
  ok(/\[richardcollins\.org\]\(https:\/\/richardcollins\.org\/\)/.test(gb) && /!\[banner\]\(https:\/\/lh3\.googleusercontent\.com\/abc\)/.test(gb) && /```python/.test(gb), "Gemini: empty link labelled, image kept, code language");
  ok(/\| Field \| Meaning \|/.test(gb) && (await MX.verifyExport(gm.md)).ok, "Gemini: table kept in archive mode, digests verify");
  ok(gm.filename === "gemini-lossless-archives-2026-12-23.md", "Gemini: file name from page title without ' - Google Gemini'", gm.filename);
  const gx = runExportInChrome(tmp, "gemini-xae", "gemini.html", "https://gemini.google.com/app/abc", "xae");
  ok(!/^\s*\|/m.test(outsideFences(bodyOf(gx.md))) && /- Row 1 \(Field: sha256\):/.test(bodyOf(gx.md)), "Gemini XAE-Safe: table rewritten as a list");

  const cg = runExportInChrome(tmp, "chatgpt", "chatgpt.html", "https://chatgpt.com/c/123", "archive");
  const cb = bodyOf(cg.md);
  ok(cg.platform === "chatgpt" && cg.u === 2 && cg.a === 1 && /## Assistant \(ChatGPT\), turn 1/.test(cb), "ChatGPT: detected, turns counted (2 user, 1 assistant)", cg.platform + " " + cg.u + "/" + cg.a);
  ok(/!\[Matsushiro\]\(https:\/\/files\.oaiusercontent\.com\/x\.png\) Where is this\?/.test(cb) && /```js/.test(cb) && !/Sidebar chat list/.test(cb), "ChatGPT: image in a user turn kept, code language, sidebar left out");
  ok(/User turns \(2\) and assistant turns \(1\) differ/.test(cg.md), "ChatGPT: unequal turn counts noted");
  const cx = runExportInChrome(tmp, "chatgpt-xae", "chatgpt.html", "https://chatgpt.com/c/123", "xae");
  ok(!/^\s*\|/m.test(outsideFences(bodyOf(cx.md))) && /checkin\.tsv/.test(bodyOf(cx.md)), "ChatGPT XAE-Safe: table rewritten as a list");

  const gk = runExportInChrome(tmp, "grok", "grok.html", "https://grok.com/chat/1", "archive");
  ok(gk.platform === "grok" && gk.u === 1 && gk.a === 1 && /Hello Grok, what is provenance\?/.test(bodyOf(gk.md)) && /## Assistant \(Grok\), turn 1/.test(bodyOf(gk.md)), "Grok (.message-bubble): detected, speakers from layout", gk.platform + " " + gk.u + "/" + gk.a);
  const gk2 = runExportInChrome(tmp, "grok2", "grok2.html", "https://x.com/i/grok?conversation=2", "archive");
  ok(gk2.platform === "grok" && /Second form question/.test(bodyOf(gk2.md)) && /Second form answer/.test(bodyOf(gk2.md)), "Grok on x.com/i/grok (data-testid messages): detected and exported");

  const ge = runExportInChrome(tmp, "generic", "generic.html", "https://example.com/chat", "xae");
  const eb = bodyOf(ge.md);
  ok(ge.platform === "generic" && /# Web Page: Some other AI chat/.test(eb) && /\[relative link\]\(https:\/\/example\.com\/rel\)/.test(eb), "generic fallback: main content exported, relative link made absolute");
  ok(/Generic fallback/.test(ge.md) && !/^\s*\|/m.test(outsideFences(eb)), "generic fallback: noted in capture notes, XAE-Safe table rewritten");
  const gm2 = runExportInChrome(tmp, "gemini-changed", "generic.html", "https://gemini.google.com/app/abc", "archive");
  ok(/No conversation turns matched the gemini selectors/.test(gm2.md) && /Some answer prose/.test(bodyOf(gm2.md)), "Gemini page with changed markup: generic fallback used and reported, not silent");

  console.log("== 14. Standalone DevTools console script ==");
  const con = fs.readFileSync(path.join(ROOT, "console", "export-ai-conversation.js"), "utf8");
  const lib = fs.readFileSync(path.join(SRC, "md-export.js"), "utf8");
  ok(con.includes(lib), "console script contains an exact copy of src/md-export.js");
  ok(/window\.prompt\("Save as \(\.md\):"/.test(con) && !/\beval\s*\(|new\s+Function\s*\(/.test(con), "console script asks 'Save as (.md):' and uses no eval");
  const c1 = runConsoleInChrome(tmp, "console-xae", "aimode.html", ["2", "My Clean Name"]);
  ok(c1.dl && c1.dl.name === "My Clean Name.md" && /# export_mode: xae-safe/.test(c1.dl.text) && /# exporter: .*\(DevTools console script\)/.test(c1.dl.text), "console script: mode 2 downloads XAE-Safe Markdown under the typed name", JSON.stringify(c1.dl && c1.dl.name));
  ok(c1.prompts.length === 2 && /^ai-mode-sounds-of-all-languages-\d{4}-\d{2}-\d{2}-xae\.md$/.test(c1.prompts[1].def), "console script: file-name box pre-filled with clean slug, date and -xae", JSON.stringify(c1.prompts.map((p) => p.def)));
  ok(c1.dl && (await MX.verifyExport(c1.dl.text)).ok && !/^\s*\|/m.test(outsideFences(bodyOf(c1.dl.text))), "console script: downloaded file digests verify and has no pipe tables in XAE-Safe mode");
  const c2 = runConsoleInChrome(tmp, "console-archive", "gemini.html", ["1", ""]);
  ok(c2.dl && /^gemini-lossless-archives-\d{4}-\d{2}-\d{2}\.md$/.test(c2.dl.name) && /# export_mode: full-archive/.test(c2.dl.text), "console script: mode 1 with empty answer uses the suggested name", JSON.stringify(c2.dl && c2.dl.name));
  const c3 = runConsoleInChrome(tmp, "console-cancel", "gemini.html", ["1", null]);
  ok(!c3.dl, "console script: Cancel in the file-name box downloads nothing");

  console.log("== 15. Cleanup of an earlier Markdown export (the real 168 KB Google Search AI Mode export) ==");
  const realPath = REAL_AIMODE_MD && fs.existsSync(REAL_AIMODE_MD) ? REAL_AIMODE_MD : path.join(FIXTURES, "aimode-earlier-export-sample.md");
  const real = fs.readFileSync(realPath, "utf8");
  const isReal = realPath === REAL_AIMODE_MD;
  const ra = await MX.cleanMarkdownExport({ markdown: real, mode: "archive", now: new Date("2026-12-23T18:30:00-06:00"), timeZone: "America/Chicago" });
  const rx = await MX.cleanMarkdownExport({ markdown: real, mode: "xae", now: new Date("2026-12-23T18:30:00-06:00"), timeZone: "America/Chicago" });
  const rab = ra.body, rxb = rx.body;
  console.log("   input: " + realPath + (isReal ? " (real export)" : " (built-in sample; set XAE_REAL_AIMODE_MD to test the real export)"));
  console.log("   before: " + JSON.stringify(ra.beforeStats) + " " + JSON.stringify(ra.before));
  console.log("   after archive: " + JSON.stringify(ra.counts) + " report: " + JSON.stringify(Object.assign({}, ra.report, { reconstructed_list: ra.report.reconstructed_list.length })));
  console.log("   after xae: " + JSON.stringify(rx.counts));
  ok(ra.platform === "aimode", "earlier export recognised as Google Search AI Mode");
  ok(ra.report.caution_lines_removed === ra.beforeStats.caution && !/^Use code with caution\.?$/m.test(rab), "every 'Use code with caution.' line removed (" + ra.report.caution_lines_removed + ")");
  ok(ra.counts.empty_label_links === 0 && ra.report.empty_label_links_fixed === ra.beforeStats.empty_links, "every empty-label link given a label (" + ra.report.empty_label_links_fixed + ")");
  ok(ra.counts.user_turns === ra.counts.assistant_turns && ra.counts.assistant_turns === ra.beforeStats.replies, "every reply now has a user-turn header: user " + ra.counts.user_turns + ", assistant " + ra.counts.assistant_turns + " (rebuilt " + ra.report.user_headers_reconstructed + ")");
  ok(ra.report.user_headers_reconstructed + ra.report.user_headers_present === ra.beforeStats.replies, "rebuilt + already present user headers = reply headings");
  ok(!/^\[Skip to /m.test(outsideFences(rab)) && !/^## Notebooks$/m.test(rab) && !/^# Shared$/m.test(rab) && !/^Copied to clipboard\.$/m.test(rab), "page chrome removed from the cleaned body");
  ok(ra.counts.code_blocks === ra.before.code_blocks, "code block count unchanged (" + ra.counts.code_blocks + ")");
  ok(ra.counts.tables === 3 || !isReal, "archive mode keeps the 3 tables", String(ra.counts.tables));
  ok(rx.counts.pipe_table_lines === 0 && rx.counts.table_lists === rx.report.tables, "XAE-Safe mode leaves no pipe table lines and writes each table as a list");
  ok((await MX.verifyExport(ra.markdown)).ok && (await MX.verifyExport(rx.markdown)).ok, "cleaned export digests verify");
  if (isReal) {
    ok(ra.beforeStats.caution === 56 && ra.report.caution_lines_removed === 56, "real export: 56 'Use code with caution.' lines removed");
    ok(ra.beforeStats.empty_links === 46 && ra.report.empty_label_links_fixed === 46, "real export: 46 empty-label links fixed");
    ok(ra.beforeStats.replies === 47 && ra.beforeStats.you_headers === 23 && ra.report.user_headers_reconstructed === 24, "real export: 47 replies, 23 user headers present, 24 rebuilt");
    ok(ra.report.code_fence_languages_added === 56, "real export: all 56 code fences given a language tag", String(ra.report.code_fence_languages_added));
    ok(ra.report.highlight_markers_removed === 12, "real export: 12 [Highlight start]/[Highlight end] markers removed");
    ok(ra.report.reply_headings_chrome_trimmed === 1, "real export: 1 reply heading with page chrome inside trimmed");
    ok(!/^Microphone$|^Send$|^Google Account$|^[^\s@]+@[^\s@]+\.[a-z]{2,}$/m.test(rab), "real export: composer and account menu lines removed");
    ok(/~~~~~~~~~~\^\^\^/.test(rab), "real export: traceback underline of tildes and carets kept and not mistaken for a code fence");
  }

  console.log("== 16. Static checks for version 1.1.0 ==");
  const popupHtml = fs.readFileSync(path.join(SRC, "popup.html"), "utf8");
  ok(/id="download-md"/.test(popupHtml) && /id="md-filename"/.test(popupHtml) && /id="md-mode-archive"/.test(popupHtml) && /id="md-mode-xae"/.test(popupHtml) && /id="capture-copy"/.test(popupHtml) && /id="export-bundle"/.test(popupHtml), "popup has Markdown mode choice, file name box and download button, and keeps the earlier buttons");
  ok(/src="md-export\.js"/.test(popupHtml), "popup loads md-export.js");
  const mdm = fs.readFileSync(path.join(SRC, "md-export.js"), "utf8");
  ok(!/\beval\s*\(|new\s+Function\s*\(|document\.cookie/.test(mdm), "md-export.js uses no eval and never reads cookies");
  for (const md of fs.readdirSync(ROOT).filter((f) => f.endsWith(".md"))) {
    ok(!/^\s*\|.*\|\s*$/m.test(fs.readFileSync(path.join(ROOT, md), "utf8")), md + " has no Markdown tables");
  }
  const todo = path.join(ROOT, "..", "..", "TODO.md");
  if (fs.existsSync(todo)) ok(!/^\s*\|.*\|\s*$/m.test(fs.readFileSync(todo, "utf8")), "repository TODO.md has no Markdown tables");
}

async function main() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "xae-ext-test-"));
  try {
    console.log("== 1. Selector contracts: host detection ==");
    ok(S.contractForUrl("https://gemini.google.com/app/abc").contract.version === "gemini-v1", "gemini.google.com -> gemini-v1");
    ok(S.contractForUrl("https://www.google.com/search?q=x&udm=50").contract.version === "aimode-v1", "www.google.com udm=50 -> aimode-v1");
    ok(S.contractForUrl("https://chatgpt.com/c/123").contract.version === "chatgpt-v1", "chatgpt.com -> chatgpt-v1");
    ok(S.contractForUrl("https://chat.openai.com/c/123").contract.version === "chatgpt-v1", "chat.openai.com -> chatgpt-v1");
    ok(S.contractForUrl("https://www.google.com/search?q=x").error === "UNSUPPORTED_HOST", "plain Google search -> UNSUPPORTED_HOST");
    ok(S.contractForUrl("https://example.com/").error === "UNSUPPORTED_HOST", "other host -> UNSUPPORTED_HOST");

    console.log("== 2. Selector contracts on documents (XAE core HTML parser, Node.js) ==");
    const asDoc = (html) => { const d = core.parseHtmlDoc(html); d.querySelector = (sel) => d.querySelectorAll.call(d, sel)[0] || null; return d; };
    // The core parser supports only tag and [data-message-author-role] selectors, so only chatgpt-v1 and tag-based checks run here.
    const gptDoc = asDoc(CHATGPT);
    const gptRoles = gptDoc.querySelectorAll("[data-message-author-role]");
    ok(gptRoles.length === 2, "core parser finds 2 data-message-author-role nodes in the ChatGPT fixture", "found " + gptRoles.length);

    console.log("== 3. Page capture in headless Chrome (real DOM) ==");
    if (!CHROME) {
      ok(false, "Google Chrome found for headless page tests");
    } else {
      const g = runInChrome(tmp, "gemini", GEMINI(), "https://gemini.google.com/app/abc");
      ok(!g.error, "gemini capture ran", g.error);
      ok(g.status === "ok" && g.selector_version === "gemini-v1", "gemini fixture -> status ok, gemini-v1", g.status + " " + JSON.stringify(g.exceptions));
      ok(g.captured_turns === 4 && g.expected_turns === 4, "gemini fixture -> 4 turns captured", g.expected_turns + "/" + g.captured_turns);
      ok(/<user-query>/.test(g.raw_dom_html) && /<model-response>/.test(g.raw_dom_html), "gemini raw_dom.html keeps <user-query> and <model-response>");

      console.log("== 4. Secret / script scrubber ==");
      const raw = g.raw_dom_html;
      ok(!/<script/i.test(raw), "scrubber removes <script>");
      ok(!/<noscript/i.test(raw) && raw.indexOf("SECRET6") < 0, "scrubber removes <noscript>");
      ok(!/type="password"/.test(raw) && raw.indexOf("SECRET3") < 0, "scrubber removes password inputs");
      ok(raw.indexOf("SECRET1") < 0 && raw.indexOf("SECRET4") < 0 && raw.indexOf("SECRET5") < 0, "scrubber removes csrf meta, nonce and data-token");
      ok(raw.indexOf("abcDEF123") < 0 && raw.indexOf("Bearer [removed]") >= 0, "scrubber replaces Bearer tokens");
      ok(g.exceptions.filter((x) => x.code === "SCRUBBED").length >= 5, "scrub actions recorded as SCRUBBED exceptions");
      const s = C.scrubHtml('<p>a</p><script src="x.js"></script><input type=\'password\'><span>Bearer zzz</span>');
      ok(s.html === '<p>a</p><span>Bearer [removed]</span>', "scrubHtml on a string", JSON.stringify(s.html));
      ok(C.scrubUrl("https://chatgpt.com/c/1?token=abc&x=1") === "https://chatgpt.com/c/1?token=[removed]&x=1", "scrubUrl replaces token parameters");
      const allSrc = fs.readdirSync(SRC).filter((f) => f.endsWith(".js")).map((f) => fs.readFileSync(path.join(SRC, f), "utf8")).join("\n");
      ok(!/document\.cookie|cookie\.getAll|chrome\.cookies/.test(allSrc.replace(/never[^.]*document\.cookie/gi, "")), "extension code never reads cookies");

      const c = runInChrome(tmp, "chatgpt", CHATGPT, "https://chatgpt.com/c/123");
      ok(c.status === "ok" && c.selector_version === "chatgpt-v1" && c.captured_turns === 2, "chatgpt fixture -> ok, 2 turns", c.status + " " + c.captured_turns + " " + JSON.stringify(c.exceptions));
      const a = runInChrome(tmp, "aimode", AIMODE, "https://www.google.com/search?q=manifest&udm=50");
      ok(a.status === "ok" && a.selector_version === "aimode-v1" && a.captured_turns === 2, "AI Mode fixture -> ok, 2 turns", a.status + " " + a.captured_turns + " " + JSON.stringify(a.exceptions));

      console.log("== 5. Loud failure on mismatched DOM (zero silent fallback) ==");
      const m1 = runInChrome(tmp, "gemini-changed", GENERIC, "https://gemini.google.com/app/abc");
      ok(m1.status === "selector_failed" && m1.exceptions.some((x) => x.code === "SELECTOR_MISMATCH"), "gemini page with changed markup -> selector_failed + SELECTOR_MISMATCH", m1.status + " " + JSON.stringify(m1.exceptions));
      const m2 = runInChrome(tmp, "chatgpt-changed", GEMINI(), "https://chatgpt.com/c/1");
      ok(m2.status === "selector_failed" && m2.exceptions.some((x) => x.code === "SELECTOR_MISMATCH"), "chatgpt contract on Gemini markup -> selector_failed", m2.status);
      const m3 = runInChrome(tmp, "unsupported", GEMINI(), "https://example.com/");
      ok(m3.status === "selector_failed" && m3.exceptions.some((x) => x.code === "UNSUPPORTED_HOST"), "unsupported host -> UNSUPPORTED_HOST", m3.status);
      const m4 = runInChrome(tmp, "collapsed", GEMINI('<model-response hidden><div class="markdown"><p>hidden turn</p></div></model-response>'), "https://gemini.google.com/app/abc");
      ok(m4.status === "partial_mismatch" && m4.exceptions.some((x) => x.code === "COLLAPSED_NODE"), "hidden turn -> partial_mismatch + COLLAPSED_NODE", m4.status + " " + JSON.stringify(m4.exceptions));
      const m5 = runInChrome(tmp, "count", GEMINI().replace("<chat-window>", '<chat-window data-xae-expected-turns="6">'), "https://gemini.google.com/app/abc");
      ok(m5.status === "partial_mismatch" && m5.expected_turns === 6 && m5.captured_turns === 4 && m5.exceptions.some((x) => x.code === "TURN_COUNT_MISMATCH"), "page expects 6 turns, 4 captured -> TURN_COUNT_MISMATCH", m5.status + " " + m5.expected_turns + "/" + m5.captured_turns);
      const m6 = runInChrome(tmp, "empty", "<!DOCTYPE html><html><head></head><body><main></main></body></html>", "https://gemini.google.com/app/abc");
      ok(m6.status === "selector_failed" || m6.status === "empty_capture", "empty gemini page fails loudly", m6.status);

      console.log("== 6. #-header checkin.tsv and exceptions.tsv ==");
      const id = "xae-20261222T201500Z-123";
      const rec = { capture_id: id, actor: "XAE Lossless Capture & Converter 1.0.0 (Chrome extension)", owner: "Richard Collins",
        source_url: g.url, captured_utc: "2026-12-22T20:15:00Z", selector_version: g.selector_version, expected_turns: g.expected_turns,
        captured_turns: g.captured_turns, raw_dom_bytes: C.byteLength(raw), raw_dom_sha512: await C.sha512(raw), raw_dom_sha256: await C.sha256(raw),
        manifest_sha256: sha256(fs.readFileSync(path.join(ROOT, "pinned_manifest.tsv"))), status: g.status };
      const ck = C.formatCheckin(rec);
      const ckLines = ck.replace(/\n$/, "").split("\n");
      const hdr = ckLines.filter((l) => l.startsWith("#"));
      const body = ckLines.filter((l) => !l.startsWith("#"));
      ok(hdr.length >= 4 && hdr.every((l) => l.startsWith("# ")), "checkin.tsv starts with '#' header lines");
      ok(body[0] === "capture_id\tactor\towner\tsource_url\tcaptured_utc\tselector_version\texpected_turns\tcaptured_turns\traw_dom_bytes\traw_dom_sha512\traw_dom_sha256\tmanifest_sha256\tstatus", "checkin.tsv column row is exact");
      ok(body.length === 2 && body[1].split("\t").length === 13, "checkin.tsv has one data row with exactly 13 columns", String(body[1] && body[1].split("\t").length));
      ok(rec.raw_dom_sha256 === sha256(Buffer.from(raw, "utf8")) && rec.raw_dom_sha512 === sha512(Buffer.from(raw, "utf8")), "sha256/sha512 from checkin.js equal Node crypto");
      ok(rec.raw_dom_bytes === Buffer.byteLength(raw, "utf8"), "raw_dom_bytes equals UTF-8 byte length");
      ok(C.formatCheckin(Object.assign({}, rec, { status: "weird" })).trim().split("\t").pop() === "selector_failed", "unknown status is written as selector_failed");
      const exRows = [{ turn_index: 2, code: "COLLAPSED_NODE", detail: "tab\there\nand newline \\ backslash" }, { turn_index: -1, code: "SCRUBBED", detail: "1 <script> element(s) removed" }];
      const ex = C.formatExceptions(id, "gemini-v1", exRows);
      const exBody = ex.replace(/\n$/, "").split("\n").filter((l) => !l.startsWith("#"));
      ok(exBody[0] === "capture_id\tturn_index\tcode\tselector_version\tdetail_escaped", "exceptions.tsv column row is exact");
      ok(exBody.length === 3 && exBody.every((l) => l.split("\t").length === 5), "exceptions.tsv rows have exactly 5 columns (tabs/newlines escaped)");
      ok(exBody[1].split("\t")[4] === "tab\\there\\nand newline \\\\ backslash", "detail_escaped escapes tab, newline and backslash", JSON.stringify(exBody[1]));
      ok(C.formatExceptions(id, "gemini-v1", []).replace(/\n$/, "").split("\n").filter((l) => !l.startsWith("#")).length === 1, "exceptions.tsv with no rows still has the column row");
      ok(!/^\s*[\[{]/m.test(ck + ex), "no JSON in checkin.tsv or exceptions.tsv");

      console.log("== 7. End-to-end conversion with bundled engine ==");
      const rg = parsers.convert(raw, { source: "gemini", inputName: g.url });
      ok(/<strong>every byte<\/strong>/.test(rg.html) && /<li>Digests<\/li>/.test(rg.html) && /<ol>/.test(rg.html), "gemini capture converts to XAE HTML (bold, lists)", rg.html.slice(0, 200));
      ok(/Richard wrote:/.test(rg.html) && /Gemini produced:/.test(rg.html), "gemini conversion labels speakers");
      ok(rg.doc.turns.length === 4, "gemini conversion finds 4 turns", String(rg.doc.turns.length));
      ok(rg.html.indexOf("SECRET") < 0 && rg.html.indexOf("abcDEF123") < 0, "converted XAE HTML contains no scrubbed secrets");
      const rc = parsers.convert(c.raw_dom_html, { source: "gpt", inputName: c.url });
      ok(/check-in bundle holds the capture/.test(rc.html) && /Explain check-in bundles/.test(rc.html), "chatgpt capture converts to XAE HTML", rc.html.slice(0, 200));
      const ra = parsers.convert(a.raw_dom_html, { source: "aimode", inputName: a.url });
      ok(/tab-separated list of files/.test(ra.html), "AI Mode capture converts to XAE HTML", ra.html.slice(0, 200));
      const txt = C.htmlToText(rg.html);
      ok(!/<[a-z]/.test(txt) && /every byte/.test(txt), "xae_paste.txt plain text has no tags");
      const rm = parsers.convert(m1.raw_dom_html, { source: "gemini", inputName: m1.url });
      ok(m1.status !== "ok", "failed capture is not treated as ok (popup leaves xae_paste empty)");
      void rm;
    }

    console.log("== 8. Static checks on the extension ==");
    const mf = JSON.parse(fs.readFileSync(path.join(SRC, "manifest.json"), "utf8"));
    ok(mf.manifest_version === 3 && mf.name === "XAE Lossless Capture & Converter" && mf.version === "1.1.0", "manifest.json: MV3, name, version");
    ok(JSON.stringify(mf.permissions) === JSON.stringify(["activeTab", "scripting", "clipboardWrite", "downloads", "storage"]), "manifest.json permissions");
    ok(mf.content_security_policy && mf.content_security_policy.extension_pages === "script-src 'self'; object-src 'self'", "manifest.json strict CSP");
    const jsFiles = [];
    (function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (f.endsWith(".js")) jsFiles.push(p); } })(SRC);
    for (const p of jsFiles) {
      const t = fs.readFileSync(p, "utf8");
      ok(!/\beval\s*\(|new\s+Function\s*\(|importScripts\s*\(\s*["']http/.test(t), "no eval / new Function / remote importScripts in " + path.relative(SRC, p));
    }
    const popup = fs.readFileSync(path.join(SRC, "popup.js"), "utf8");
    ok(/new ClipboardItem/.test(popup) && /"text\/html"/.test(popup) && /"text\/plain"/.test(popup), "popup writes ClipboardItem text/html + text/plain");
    ok(!/navigator\.clipboard|ClipboardItem|execCommand/.test(fs.readFileSync(path.join(SRC, "background.js"), "utf8")), "background service worker makes no clipboard calls");
    for (const md of ["CHECKIN_SPEC.md", "README.md"]) {
      const t = fs.readFileSync(path.join(ROOT, md), "utf8");
      ok(!/^\s*\|.*\|\s*$/m.test(t), md + " has no Markdown tables");
    }
    ok(/capture_id\tactor\towner\tsource_url\tcaptured_utc\tselector_version\texpected_turns\tcaptured_turns\traw_dom_bytes\traw_dom_sha512\traw_dom_sha256\tmanifest_sha256\tstatus/.test(fs.readFileSync(path.join(ROOT, "CHECKIN_SPEC.md"), "utf8")), "CHECKIN_SPEC.md lists the exact checkin.tsv columns");
    ok(fs.readFileSync(path.join(ROOT, "pinned_manifest.tsv")).equals(fs.readFileSync(path.join(ROOT, "pinned_manifest.tsv"))), "pinned_manifest.tsv present");

    console.log("== 9. Build parity gate ==");
    const build = path.join(ROOT, "scripts", "build_extension.py");
    const b1 = spawnSync("python3", [build], { encoding: "utf8" });
    ok(b1.status === 0 && /BUILD OK/.test(b1.stdout), "build_extension.py passes on the clean tree", b1.stdout + b1.stderr);
    const zip = path.join(ROOT, "release", "xae-extension-v1.1.0.zip");
    const z1 = sha256(fs.readFileSync(zip));
    spawnSync("python3", [build], { encoding: "utf8" });
    ok(sha256(fs.readFileSync(zip)) === z1, "release zip is deterministic (same sha256 on rebuild)", z1);
    // Drift test on a temporary copy, so the real files are never touched.
    const copy = path.join(tmp, "drift-copy");
    fs.cpSync(ROOT, copy, { recursive: true });
    const before = sha256(fs.readFileSync(path.join(SRC, "vendor", "xae-core.js")));
    fs.appendFileSync(path.join(copy, "src", "vendor", "xae-core.js"), "\n/* temporary mutation for the drift test */\n");
    const b2 = spawnSync("python3", [build, "--root", copy], { encoding: "utf8" });
    ok(b2.status !== 0 && /BUILD FAILED/.test(b2.stderr) && /DRIFT/.test(b2.stdout), "mutated xae-core.js copy -> build fails non-zero and loudly", "exit " + b2.status);
    const copy2 = path.join(tmp, "drift-copy-parsers");
    fs.cpSync(ROOT, copy2, { recursive: true });
    fs.appendFileSync(path.join(copy2, "src", "vendor", "parsers.js"), "\n");
    const b3 = spawnSync("python3", [build, "--root", copy2], { encoding: "utf8" });
    ok(b3.status !== 0, "mutated parsers.js copy -> build fails non-zero", "exit " + b3.status);
    ok(sha256(fs.readFileSync(path.join(SRC, "vendor", "xae-core.js"))) === before, "real src/vendor/xae-core.js unchanged after the drift test");
    const b4 = spawnSync("python3", [build, "--check-only"], { encoding: "utf8" });
    ok(b4.status === 0, "build_extension.py --check-only passes on the clean tree", b4.stdout + b4.stderr);
  try { await markdownTests(tmp); } catch (e) { failed++; console.log("FAIL  markdown tests error: " + (e && e.stack ? e.stack : e)); }
  } catch (e) {
    failed++;
    console.log("FAIL  unexpected error: " + (e && e.stack ? e.stack : e));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  console.log("");
  console.log("RESULT: " + passed + " passed, " + failed + " failed");
  process.exit(failed ? 1 : 0);
}
main();
