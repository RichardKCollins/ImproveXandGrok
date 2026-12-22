/* checkin.js - #-header check-in records, secret scrubber and digests for XAE Lossless Capture & Converter, version 1.0.0.
   Formats checkin.tsv and exceptions.tsv (see CHECKIN_SPEC.md). No JSON in any record.
   Works in the extension popup and in Node.js tests.
   Digests: WebCrypto crypto.subtle.digest in browsers; Node.js uses the same WebCrypto global,
   falling back to require("crypto") only if WebCrypto is missing.
   Never reads document.cookie. No eval, no new Function, no remote code.
   License: MIT. Richard Collins, The Internet Foundation. */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module === "object" && module && module.exports) module.exports = api;
  if (root) root.XAECheckin = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
"use strict";
  var VERSION = "1.0.0";
  var CHECKIN_COLUMNS = ["capture_id", "actor", "owner", "source_url", "captured_utc", "selector_version",
    "expected_turns", "captured_turns", "raw_dom_bytes", "raw_dom_sha512", "raw_dom_sha256", "manifest_sha256", "status"];
  var EXCEPTION_COLUMNS = ["capture_id", "turn_index", "code", "selector_version", "detail_escaped"];
  var STATUSES = ["ok", "partial_mismatch", "selector_failed", "empty_capture"];
  var BUNDLE_FILES = ["checkin.tsv", "exceptions.tsv", "raw_dom.html", "xae_paste.html", "xae_paste.txt"];

  function utf8Bytes(s) {
    if (typeof TextEncoder !== "undefined") return new TextEncoder().encode(String(s));
    throw new Error("TextEncoder is not available");
  }

  function hex(buf) {
    var b = new Uint8Array(buf), out = "";
    for (var i = 0; i < b.length; i++) out += (b[i] < 16 ? "0" : "") + b[i].toString(16);
    return out;
  }

  /* Returns a Promise of lowercase hex digest of the UTF-8 bytes of text (or of a Uint8Array). */
  function digest(alg, data) {
    var bytes = (data && data.buffer && typeof data.byteLength === "number" && !(typeof data === "string")) ? data : utf8Bytes(data);
    var subtle = (typeof crypto !== "undefined" && crypto.subtle) ? crypto.subtle : null;
    if (subtle) return subtle.digest(alg, bytes).then(hex);
    if (typeof require === "function") {
      var name = alg.toLowerCase().replace("-", "");
      return Promise.resolve(require("crypto").createHash(name).update(Buffer.from(bytes)).digest("hex"));
    }
    return Promise.reject(new Error("no digest implementation available"));
  }
  function sha256(data) { return digest("SHA-256", data); }
  function sha512(data) { return digest("SHA-512", data); }
  function byteLength(s) { return utf8Bytes(s).length; }

  /* Escape a TSV cell: backslash, tab, CR and LF. */
  function tsvCell(v) {
    var s = v === null || v === undefined ? "" : String(v);
    return s.replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\r/g, "\\r").replace(/\n/g, "\\n");
  }

  function utcNow() { return new Date().toISOString().replace(/\.\d{3}Z$/, "Z"); }

  function makeCaptureId(d) {
    d = d || new Date();
    var iso = d.toISOString(); // 2026-12-22T20:10:11.123Z
    return "xae-" + iso.slice(0, 19).replace(/[-:]/g, "") + "Z-" + iso.slice(20, 23);
  }

  /* Remove secrets and executable markup from a cloned DOM HTML string. Returns {html, removed: [{code, detail}]}. */
  function scrubHtml(html) {
    var s = String(html || "");
    var removed = [];
    function drop(re, label) {
      var n = 0;
      s = s.replace(re, function () { n++; return ""; });
      if (n) removed.push({code: "SCRUBBED", detail: n + " " + label + " removed"});
    }
    drop(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, "<script> element(s)");
    drop(/<script\b[^>]*\/?>/gi, "unclosed <script> tag(s)");
    drop(/<noscript\b[^>]*>[\s\S]*?<\/noscript\s*>/gi, "<noscript> element(s)");
    drop(/<input\b[^>]*\btype\s*=\s*(?:"password"|'password'|password)[^>]*>/gi, '<input type="password"> element(s)');
    drop(/<meta\b[^>]*(?:csrf|token|nonce)[^>]*>/gi, "token/nonce <meta> element(s)");
    drop(/\snonce\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "nonce attribute(s)");
    drop(/\sdata-(?:token|auth|csrf|api-key|session)[a-z0-9_-]*\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "data-token/auth attribute(s)");
    var nb = 0;
    s = s.replace(/Bearer\s+[A-Za-z0-9\-._~+\/]+=*/g, function () { nb++; return "Bearer [removed]"; });
    if (nb) removed.push({code: "SCRUBBED", detail: nb + " Bearer token(s) replaced"});
    var nk = 0;
    s = s.replace(/([?&](?:access_token|auth|token|key|api_key|sig|signature)=)[^&"'\s<>]+/gi, function (m, p) { nk++; return p + "[removed]"; });
    if (nk) removed.push({code: "SCRUBBED", detail: nk + " token-like URL parameter(s) replaced"});
    var nc = 0;
    s = s.replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, function () { nc++; return ""; });
    if (nc) removed.push({code: "SCRUBBED", detail: nc + " inline event handler attribute(s) removed"});
    return {html: s, removed: removed};
  }

  /* Remove query parameters that look like credentials from the recorded source URL. */
  function scrubUrl(url) {
    return String(url || "").replace(/([?&](?:access_token|auth|token|key|api_key|sig|signature)=)[^&#]+/gi, "$1[removed]");
  }

  function formatCheckin(rec) {
    var status = STATUSES.indexOf(rec.status) >= 0 ? rec.status : "selector_failed";
    var lines = [
      "# format: xae-checkin-tsv",
      "# version: " + VERSION,
      "# spec: CHECKIN_SPEC.md (ImproveXandGrok tools/xae-extension)",
      "# bundle_files: " + BUNDLE_FILES.join("\t"),
      "# columns: " + CHECKIN_COLUMNS.join("\t"),
      CHECKIN_COLUMNS.join("\t")
    ];
    var row = CHECKIN_COLUMNS.map(function (c) { return tsvCell(c === "status" ? status : rec[c]); });
    lines.push(row.join("\t"));
    return lines.join("\n") + "\n";
  }

  function formatExceptions(captureId, selectorVersion, rows) {
    rows = rows || [];
    var lines = [
      "# format: xae-exceptions-tsv",
      "# version: " + VERSION,
      "# capture_id: " + tsvCell(captureId),
      "# selector_version: " + tsvCell(selectorVersion),
      "# entries: " + rows.length,
      "# escaping: detail_escaped uses \\\\ for backslash, \\t for tab, \\n for newline, \\r for carriage return",
      "# columns: " + EXCEPTION_COLUMNS.join("\t"),
      EXCEPTION_COLUMNS.join("\t")
    ];
    rows.forEach(function (r) {
      lines.push([tsvCell(captureId), tsvCell(r.turn_index), tsvCell(r.code), tsvCell(r.selector_version || selectorVersion), tsvCell(r.detail)].join("\t"));
    });
    return lines.join("\n") + "\n";
  }

  /* Plain text of XAE HTML, for the text/plain clipboard fallback and xae_paste.txt. */
  function htmlToText(html) {
    var s = String(html || "");
    s = s.replace(/<br\s*\/?>/gi, "\n");
    s = s.replace(/<li\b[^>]*>/gi, "- ");
    s = s.replace(/<\/(p|h[1-6]|li|blockquote|pre|ul|ol|div)>/gi, "\n\n");
    s = s.replace(/<[^>]+>/g, "");
    s = s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
    return s.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
  }

  return {
    VERSION: VERSION,
    CHECKIN_COLUMNS: CHECKIN_COLUMNS,
    EXCEPTION_COLUMNS: EXCEPTION_COLUMNS,
    STATUSES: STATUSES,
    BUNDLE_FILES: BUNDLE_FILES,
    sha256: sha256,
    sha512: sha512,
    byteLength: byteLength,
    tsvCell: tsvCell,
    utcNow: utcNow,
    makeCaptureId: makeCaptureId,
    scrubHtml: scrubHtml,
    scrubUrl: scrubUrl,
    formatCheckin: formatCheckin,
    formatExceptions: formatExceptions,
    htmlToText: htmlToText
  };
});
