/* popup.js - user-gesture popup for XAE Lossless Capture & Converter, version 1.1.0.
   - Shows the detected host and selector contract, the pinned manifest.tsv sha256, and the owner field.
   - Capture & Copy for X Article Editor: captures in the active tab, digests raw_dom.html,
     converts locally with the bundled XAECore + XAEParsers, and writes text/html + text/plain to the
     clipboard with ClipboardItem inside this popup's user gesture (plain-text fallback if blocked).
   - Export Lossless Check-In Bundle: downloads the five bundle files into a timestamped folder.
   - Download Markdown / Copy Markdown (version 1.1.0): runs md-export.js in the active tab and downloads or copies a
     fuller Markdown export (Full Archive or XAE-Safe) with provenance header and capture notes, under the file name shown.
   No eval, no new Function, no remote code. License: MIT. Richard Collins, The Internet Foundation. */
(function () {
"use strict";
  var $ = function (id) { return document.getElementById(id); };
  var C = XAECheckin, S = XAESelectors;
  var META = (typeof XAE_PINNED !== "undefined") ? XAE_PINNED : null;
  var ACTOR = "XAE Lossless Capture & Converter 1.0.0 (Chrome extension)";
  var last = null; // last capture bundle, kept only while the popup is open

  function setResult(text, cls) { var r = $("result"); r.textContent = text; r.className = cls || ""; }

  function activeTab() {
    return chrome.tabs.query({active: true, currentWindow: true}).then(function (tabs) { return tabs && tabs[0]; });
  }

  function owner() { return $("owner").value.trim() || "Richard Collins"; }

  async function checkParity() {
    if (!META) { $("parity").textContent = "Warning: pinned_manifest_meta.js missing; rebuild with scripts/build_extension.py"; return; }
    $("manifest-sha").textContent = META.MANIFEST_SHA256;
    try {
      var core = await (await fetch(chrome.runtime.getURL("vendor/xae-core.js"))).text();
      var parsers = await (await fetch(chrome.runtime.getURL("vendor/parsers.js"))).text();
      var c = await C.sha256(core), p = await C.sha256(parsers);
      if (c === META.CORE_SHA256 && p === META.PARSERS_SHA256) $("parity").textContent = "OK: bundled xae-core.js and parsers.js match pinned_manifest.tsv";
      else $("parity").textContent = "WARNING: bundled engine differs from pinned_manifest.tsv (xae-core.js " + c.slice(0, 12) + "..., parsers.js " + p.slice(0, 12) + "...)";
    } catch (e) { $("parity").textContent = "Could not check bundled engine: " + e.message; }
  }

  async function showTab() {
    var tab = await activeTab();
    var url = tab && tab.url ? tab.url : "";
    $("tab-url").textContent = url || "(no active tab URL; click the extension on the conversation tab)";
    if (!url) { $("host-info").textContent = "(unknown)"; return; }
    var pick = S.contractForUrl(url);
    $("host-info").textContent = pick.error ? pick.error + ": " + pick.detail : pick.host + " / " + pick.contract.version;
  }

  /* Inject selector + capture scripts into the active tab and run the capture there. */
  async function runCapture() {
    var tab = await activeTab();
    if (!tab || !tab.id) throw new Error("no active tab");
    await chrome.scripting.executeScript({target: {tabId: tab.id}, files: ["selectors.js", "checkin.js", "content.js"]});
    var res = await chrome.scripting.executeScript({target: {tabId: tab.id}, func: function () { return globalThis.XAEContent.capture(); }});
    if (!res || !res[0] || !res[0].result) throw new Error("capture returned no result (the page may block extension scripts)");
    return res[0].result;
  }

  function convert(cap) {
    if (cap.status !== "ok" && cap.status !== "partial_mismatch") return {html: "", text: "", exceptions: ""};
    if (!cap.raw_dom_html) return {html: "", text: "", exceptions: ""};
    var r = XAEParsers.convert(cap.raw_dom_html, {source: cap.source || "auto", inputName: cap.url || "captured tab"});
    return {html: r.html, text: C.htmlToText(r.html), exceptions: r.exceptions, turns: r.doc.turns.length};
  }

  async function buildBundle(cap) {
    var now = new Date();
    var id = C.makeCaptureId(now);
    var raw = cap.raw_dom_html || "";
    var s512 = await C.sha512(raw), s256 = await C.sha256(raw);
    var conv = convert(cap);
    var exceptions = (cap.exceptions || []).slice();
    if (cap.status === "ok" && conv.turns !== undefined && cap.source === "gemini" && conv.turns !== cap.captured_turns) {
      exceptions.push({turn_index: -1, code: "TURN_COUNT_MISMATCH", detail: "captured " + cap.captured_turns + " turn elements, converter found " + conv.turns + " turns"});
      cap.status = "partial_mismatch";
    }
    var rec = {
      capture_id: id, actor: ACTOR, owner: owner(), source_url: cap.url || "", captured_utc: C.utcNow(),
      selector_version: cap.selector_version || "", expected_turns: cap.expected_turns, captured_turns: cap.captured_turns,
      raw_dom_bytes: C.byteLength(raw), raw_dom_sha512: s512, raw_dom_sha256: s256,
      manifest_sha256: META ? META.MANIFEST_SHA256 : "", status: cap.status
    };
    var folder = "xae-checkin-" + id.replace(/^xae-/, "");
    return {
      id: id, folder: folder, rec: rec, cap: cap, conv: conv, exceptions: exceptions,
      files: {
        "checkin.tsv": C.formatCheckin(rec),
        "exceptions.tsv": C.formatExceptions(id, cap.selector_version || "", exceptions),
        "raw_dom.html": raw,
        "xae_paste.html": conv.html,
        "xae_paste.txt": conv.text
      }
    };
  }

  function summary(b, extra) {
    var r = b.rec;
    var lines = [
      "status: " + r.status,
      "capture_id: " + r.capture_id,
      "selector_version: " + (r.selector_version || "(none)"),
      "expected_turns: " + r.expected_turns + "   captured_turns: " + r.captured_turns,
      "exceptions: " + b.exceptions.length,
      "raw_dom_bytes: " + r.raw_dom_bytes,
      "raw_dom_sha256: " + r.raw_dom_sha256
    ];
    b.exceptions.forEach(function (x) { lines.push("  - " + x.code + " (turn " + x.turn_index + "): " + x.detail); });
    if (extra) lines.push(extra);
    return lines.join("\n");
  }

  /* Clipboard write: must be called from the popup while the click's user activation is alive.
     The capture Promise is passed into ClipboardItem so the write starts inside the gesture. */
  function writeClipboard(bundlePromise) {
    if (typeof ClipboardItem !== "undefined" && navigator.clipboard && navigator.clipboard.write) {
      try {
        var item = new ClipboardItem({
          "text/html": bundlePromise.then(function (b) { return new Blob([b.conv.html], {type: "text/html"}); }),
          "text/plain": bundlePromise.then(function (b) { return new Blob([b.conv.text], {type: "text/plain"}); })
        });
        return navigator.clipboard.write([item]).then(function () { return "clipboard: wrote text/html + text/plain"; },
          function (e) { return fallbackCopy(bundlePromise, e); });
      } catch (e) { return fallbackCopy(bundlePromise, e); }
    }
    return fallbackCopy(bundlePromise, new Error("ClipboardItem not available"));
  }

  async function fallbackCopy(bundlePromise, why) {
    var b = await bundlePromise;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(b.conv.html);
        return "clipboard: rich copy blocked (" + (why && why.message ? why.message : why) + "); wrote HTML source as plain text instead";
      }
    } catch (e) { /* try execCommand */ }
    try {
      var ta = document.createElement("textarea");
      ta.value = b.conv.html;
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      if (ok) return "clipboard: rich copy blocked; copied HTML source as plain text with execCommand";
    } catch (e2) { /* report below */ }
    return "clipboard: FAILED (" + (why && why.message ? why.message : why) + "). Use Export Lossless Check-In Bundle and open xae_paste.html.";
  }

  $("capture-copy").addEventListener("click", function () {
    setResult("Capturing...");
    var bundlePromise = runCapture().then(buildBundle);
    var clipPromise = writeClipboard(bundlePromise.then(function (b) {
      if (!b.conv.html) return {conv: {html: "", text: ""}};
      return b;
    }));
    bundlePromise.then(async function (b) {
      last = b;
      var clip = await clipPromise;
      if (!b.conv.html) clip = "clipboard: nothing copied because capture failed loudly";
      setResult(summary(b, clip), b.rec.status === "ok" ? "ok" : "bad");
    }, function (e) { setResult("Capture failed: " + (e && e.message ? e.message : e), "bad"); });
  });

  function downloadText(text, type, filename) {
    var url = URL.createObjectURL(new Blob([text], {type: type + ";charset=utf-8"}));
    return chrome.downloads.download({url: url, filename: filename, saveAs: false, conflictAction: "uniquify"}).then(function (id) {
      setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
      return id;
    });
  }

  $("export-bundle").addEventListener("click", async function () {
    setResult("Capturing for export...");
    try {
      var b = await runCapture().then(buildBundle); // always capture fresh for export
      last = b;
      var types = {"checkin.tsv": "text/tab-separated-values", "exceptions.tsv": "text/tab-separated-values",
        "raw_dom.html": "text/html", "xae_paste.html": "text/html", "xae_paste.txt": "text/plain"};
      for (var i = 0; i < C.BUNDLE_FILES.length; i++) {
        var name = C.BUNDLE_FILES[i];
        await downloadText(b.files[name], types[name], b.folder + "/" + name);
      }
      setResult(summary(b, "exported: Downloads/" + b.folder + "/ (" + C.BUNDLE_FILES.join(", ") + ")"), b.rec.status === "ok" ? "ok" : "bad");
    } catch (e) { setResult("Export failed: " + (e && e.message ? e.message : e), "bad"); }
  });

  $("save-owner").addEventListener("click", function () {
    chrome.storage.local.set({owner: owner()}).then(function () { setResult("Owner saved: " + owner()); });
  });

  chrome.storage.local.get({owner: "Richard Collins"}).then(function (v) { $("owner").value = v.owner || "Richard Collins"; });
  checkParity();
  showTab();

  /* ---------------- Markdown export (version 1.1.0) ---------------- */
  var MX = (typeof XAEMarkdownExport !== "undefined") ? XAEMarkdownExport : null;
  var mdCache = {};      // mode -> export result, while the popup is open
  var mdNameEdited = false;

  function mdMode() { return $("md-mode-xae").checked ? "xae" : "archive"; }

  /* Scroll/expand pass (reuses content.js), then read the live DOM with md-export.js inside the tab. */
  async function runMarkdownExport(mode) {
    var tab = await activeTab();
    if (!tab || !tab.id) throw new Error("no active tab");
    await chrome.scripting.executeScript({target: {tabId: tab.id}, files: ["md-export.js", "selectors.js", "checkin.js", "content.js"]});
    var res = await chrome.scripting.executeScript({target: {tabId: tab.id}, func: function (m) {
      var pass = Promise.resolve(null);
      try {
        var pick = globalThis.XAESelectors ? globalThis.XAESelectors.contractForUrl(location.href) : null;
        if (pick && pick.contract && globalThis.XAEContent && globalThis.XAEContent.expandPass) pass = globalThis.XAEContent.expandPass(document, pick.contract, {}).catch(function () { return null; });
      } catch (e) { pass = Promise.resolve(null); }
      return pass.then(function (p) {
        return globalThis.XAEMarkdownExport.exportDocument({document: document, url: location.href, mode: m, via: "Chrome extension"}).then(function (r) {
          return {markdown: r.markdown, filename: r.filename, platform: r.platform, title: r.title, userTurns: r.userTurns,
            assistantTurns: r.assistantTurns, sha256: r.sha256, sha512: r.sha512, counts: r.counts, warnings: r.warnings, pass: p};
        });
      });
    }, args: [mode]});
    if (!res || !res[0] || !res[0].result) throw new Error("the Markdown export returned no result (the page may block extension scripts)");
    return res[0].result;
  }

  function mdSummary(r, extra) {
    var c = r.counts || {};
    var lines = [
      "Markdown export (" + (mdMode() === "xae" ? "XAE-Safe" : "Full Archive") + ")",
      "platform: " + r.platform + "   title: " + r.title,
      "user turns: " + r.userTurns + "   assistant turns: " + r.assistantTurns,
      "code blocks: " + c.code_blocks + "   tables: " + ((c.tables || 0) + (c.table_lists || 0)) + "   links: " + c.links + "   images: " + c.images,
      "body sha256: " + r.sha256
    ];
    (r.warnings || []).forEach(function (w) { lines.push("  - " + w); });
    if (extra) lines.push(extra);
    lines.push("Open the end of the .md file to read the full capture notes.");
    return lines.join("\n");
  }

  async function mdGet(mode) {
    setResult("Reading the conversation from the page...");
    var r = await runMarkdownExport(mode);
    mdCache[mode] = r;
    if (!mdNameEdited || !$("md-filename").value.trim()) { $("md-filename").value = mode === "xae" ? r.filename.replace(/\.md$/, "-xae.md") : r.filename; }
    return r;
  }

  $("md-filename").addEventListener("input", function () { mdNameEdited = true; });

  ["md-mode-archive", "md-mode-xae"].forEach(function (id) {
    $(id).addEventListener("change", function () {
      var mode = mdMode();
      if (!mdNameEdited && mdCache[mode]) $("md-filename").value = mode === "xae" ? mdCache[mode].filename.replace(/\.md$/, "-xae.md") : mdCache[mode].filename;
      else if (!mdNameEdited && $("md-filename").value) {
        var v = $("md-filename").value;
        $("md-filename").value = mode === "xae" ? v.replace(/(-xae)?\.md$/, "-xae.md") : v.replace(/-xae\.md$/, ".md");
      }
    });
  });

  $("download-md").addEventListener("click", async function () {
    try {
      var mode = mdMode();
      var r = await mdGet(mode);
      var name = MX ? MX.cleanFilename($("md-filename").value, r.filename) : ($("md-filename").value || r.filename);
      $("md-filename").value = name;
      await downloadText(r.markdown, "text/markdown", name);
      setResult(mdSummary(r, "downloaded: Downloads/" + name), "ok");
    } catch (e) { setResult("Markdown download failed: " + (e && e.message ? e.message : e), "bad"); }
  });

  $("copy-md").addEventListener("click", async function () {
    try {
      var r = await mdGet(mdMode());
      await navigator.clipboard.writeText(r.markdown);
      setResult(mdSummary(r, "copied the Markdown to the clipboard"), "ok");
    } catch (e) { setResult("Markdown copy failed: " + (e && e.message ? e.message : e), "bad"); }
  });

  /* Suggest a file name from the tab title when the popup opens. This only reads the tab title and URL;
     it does not run anything in the page. The name is replaced by the conversation title after the first export. */
  (async function () {
    try {
      var tab = await activeTab();
      if (!tab || !MX || $("md-filename").value.trim()) return;
      var plat = MX.detectPlatform(tab.url || "", null);
      var t = String(tab.title || "").replace(/\s*[\-\u2013|]\s*(Google Gemini|Gemini|ChatGPT|Grok|Google Search|Google)\s*$/i, "");
      $("md-filename").value = MX.defaultFilename(t, plat, MX.timeInfo(new Date()).date);
    } catch (e) { /* the name is filled after the export */ }
  })();

})();
