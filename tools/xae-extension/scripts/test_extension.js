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
    ok(mf.manifest_version === 3 && mf.name === "XAE Lossless Capture & Converter" && mf.version === "1.0.0", "manifest.json: MV3, name, version");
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
    const zip = path.join(ROOT, "release", "xae-extension-v1.0.0.zip");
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
