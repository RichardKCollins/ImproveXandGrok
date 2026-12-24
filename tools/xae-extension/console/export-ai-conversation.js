/* export-ai-conversation.js - standalone DevTools console script, version 1.1.0.
   Richard Collins, The Internet Foundation. License: MIT.

   How to use: open the AI conversation, press F12 and choose Console, paste this whole file, press Enter.
   Answer 1 (Full Archive Markdown) or 2 (XAE-Safe Markdown), then confirm or edit the file name in the
   "Save as (.md):" box and press Enter. The .md file is downloaded to your Downloads folder.

   Works on Google Search AI Mode, Gemini, ChatGPT, Grok (grok.com and x.com/i/grok), and any other page
   (generic fallback). No installation, no network requests, no eval.
   The exporter code below is an exact copy of src/md-export.js; scripts/test_extension.js checks that. */
/* md-export.js - multi-AI conversation DOM-to-Markdown exporter with cleanup, provenance header and capture notes.
   XAE Lossless Capture & Converter, version 1.1.0. Richard Collins, The Internet Foundation. License: MIT.

   Used by the Chrome extension popup (injected into the active tab) and, as an exact copy, inside the
   standalone DevTools console script console/export-ai-conversation.js.

   Platforms: Google Search AI Mode, Gemini, ChatGPT, Grok (x.com/i/grok and grok.com), and a generic
   fallback for any other page. Two export modes:
     archive  - Full Archive Markdown (pipe tables kept; full fidelity for archive, GitHub, other AIs)
     xae      - XAE-Safe Markdown (every pipe table rewritten as lists, so it pastes into X Article Editor)
   Every export has three parts: a self-describing '#'-prefixed provenance header, the cleaned
   conversation body (between two marker lines; the SHA-256 and SHA-512 digests cover this body), and
   capture notes with counts and warnings. No JSON. Pure JavaScript, no eval, no remote code.
   Also cleans an older Markdown export made by the earlier Google AI Mode console script
   (cleanMarkdownExport), which is how the real 168 KB export was checked. */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module === "object" && module && module.exports) module.exports = api;
  if (root) root.XAEMarkdownExport = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
"use strict";
  var VERSION = "1.1.0";
  var EXPORTER = "XAE Lossless Capture & Converter";
  var BODY_BEGIN = "<!-- BEGIN CONVERSATION BODY -->";
  var BODY_END = "<!-- END CONVERSATION BODY -->";
  var SELECTORS = { aimode: "aimode-md-v2", gemini: "gemini-md-v1", chatgpt: "chatgpt-md-v1", grok: "grok-md-v1", generic: "generic-md-v1" };
  var PLATFORM_NAMES = { aimode: "Google Search AI Mode", gemini: "Gemini", chatgpt: "ChatGPT", grok: "Grok", generic: "Generic web page (fallback)" };

  /* ------------------------------------------------------------ small helpers */
  function tagOf(el) { return el && el.tagName ? String(el.tagName).toLowerCase() : ""; }
  function attr(el, n) { try { return el.getAttribute ? el.getAttribute(n) : null; } catch (e) { return null; } }
  function kids(el) { return el && el.childNodes ? Array.prototype.slice.call(el.childNodes) : []; }
  function elemKids(el) { return kids(el).filter(function (n) { return n.nodeType === 1; }); }
  function qsa(el, sel) { try { return Array.prototype.slice.call(el.querySelectorAll(sel)); } catch (e) { return []; } }
  function qs(el, sel) { try { return el.querySelector(sel); } catch (e) { return null; } }
  function txt(el) { return el && el.textContent ? String(el.textContent) : ""; }
  function collapse(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
  function classes(el) { var c = el && el.className; if (c && typeof c === "object" && "baseVal" in c) c = c.baseVal; return String(c || ""); }
  function norm(s) { return collapse(s).toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"'); }
  function utf8Length(s) { return new TextEncoder().encode(String(s)).length; }
  function bump(obj, k, n) { obj[k] = (obj[k] || 0) + (n || 1); }
  function hostOf(url) { try { return new URL(url).hostname.replace(/^www\./, ""); } catch (e) { return ""; } }
  function absUrl(href, base) { if (!href) return ""; try { return new URL(href, base || undefined).href; } catch (e) { return href; } }
  function mdLinkText(s) { return String(s).replace(/([\[\]\\])/g, "\\$1"); }

  function newStats() {
    return {
      headings: 0, code_blocks: 0, code_language_from_class: 0, code_language_from_label: 0, code_blocks_without_language: 0,
      tables: 0, tables_converted_to_lists: 0, links: 0, empty_label_links: 0, empty_label_links_fixed: 0, empty_label_link_sources: {},
      images: 0, images_data: 0, images_blob: 0, images_without_src: 0,
      svg_skipped: 0, svg_kept_as_label: 0, iframes: 0, canvases: 0, videos: 0, audios: 0, shadow_roots: 0,
      hidden_skipped: 0, chrome_elements_removed: 0, buttons_skipped: 0, math: 0
    };
  }

  /* ------------------------------------------------------------ platforms */
  function detectPlatform(url, doc) {
    var host = "", path = "", search = "";
    try { var u = new URL(url); host = u.hostname.toLowerCase(); path = u.pathname; search = u.search; } catch (e) { /* ignore */ }
    if (host === "gemini.google.com") return "gemini";
    if (host === "chatgpt.com" || host === "chat.openai.com" || /\.chatgpt\.com$/.test(host)) return "chatgpt";
    if (host === "grok.com" || /\.grok\.com$/.test(host) || host === "grok.x.ai") return "grok";
    if ((host === "x.com" || host === "twitter.com") && /^\/i\/grok/.test(path)) return "grok";
    if ((host === "www.google.com" || host === "google.com") && (/[?&]udm=50(?:&|$)/.test(search) || /^\/aimode/.test(path) || /[?&]aep=/.test(search))) return "aimode";
    if (doc) {
      if (qs(doc, "user-query, model-response")) return "gemini";
      if (qs(doc, "[data-message-author-role]")) return "chatgpt";
      var hs = qsa(doc, "h1, h2, h3");
      for (var i = 0; i < hs.length; i++) { var h = collapse(txt(hs[i])); if (/^AI Mode (Conversation|reply)/i.test(h) || /^You (said|sent):/i.test(h)) return "aimode"; }
    }
    return "generic";
  }

  var SKIP_TAGS = { script: 1, style: 1, noscript: 1, template: 1, link: 1, meta: 1, head: 1, input: 1, textarea: 1, select: 1, option: 1 };

  function isHidden(el, win) {
    if (!el || el.nodeType !== 1) return false;
    if (el.hasAttribute && el.hasAttribute("hidden")) return true;
    if (attr(el, "aria-hidden") === "true" && tagOf(el) !== "svg") return true;
    if (/display\s*:\s*none|visibility\s*:\s*hidden/i.test(attr(el, "style") || "")) return true;
    if (win && win.getComputedStyle) {
      try { var st = win.getComputedStyle(el); if (st && (st.display === "none" || st.visibility === "hidden")) return true; } catch (e) { /* ignore */ }
    }
    return false;
  }

  /* ------------------------------------------------------------ DOM serializer */
  function svgLabel(el, ctx) {
    var s = ctx.stats;
    var label = collapse(attr(el, "aria-label") || txt(qs(el, "title")) || "");
    var texts = qsa(el, "text").map(txt).join(" ");
    if (!label && collapse(texts)) label = collapse(texts);
    if (!label) { s.svg_skipped++; return ""; }
    s.svg_kept_as_label++;
    ctx.warnings.push("SVG drawing kept only as its text label: \"" + label.slice(0, 120) + "\" (the drawing itself is not in Markdown)");
    return "[SVG drawing: " + label.replace(/[\[\]]/g, "") + "]";
  }

  function imageMd(el, ctx) {
    var s = ctx.stats;
    s.images++;
    var src = attr(el, "src") || attr(el, "data-src") || "";
    if (!src) { var ss = attr(el, "srcset"); if (ss) src = ss.split(",")[0].trim().split(/\s+/)[0]; }
    var alt = collapse(attr(el, "alt") || attr(el, "aria-label") || attr(el, "title") || "");
    var note = "";
    if (!src) { s.images_without_src++; note = " (image has no src; not recoverable)"; ctx.warnings.push("Image " + s.images + " has no src" + (alt ? " (alt: " + alt + ")" : "")); }
    else if (/^data:/i.test(src)) { s.images_data++; note = " (inline data: image, " + src.length + " characters, kept in full)"; }
    else if (/^blob:/i.test(src)) { s.images_blob++; note = " (blob: image; only valid while this tab stays open, save the image separately)"; ctx.warnings.push("Image " + s.images + " uses a blob: URL that stops working when the tab closes: " + src); }
    else src = absUrl(src, ctx.baseUrl);
    if (!alt) alt = "image " + s.images + " (no alt text)";
    return "![" + mdLinkText(alt) + "](" + (src || "missing-image").replace(/\)/g, "%29") + ")" + note;
  }

  function embedNote(el, ctx) {
    var t = tagOf(el), s = ctx.stats;
    var label = collapse(attr(el, "title") || attr(el, "aria-label") || "");
    var src = attr(el, "src") ? absUrl(attr(el, "src"), ctx.baseUrl) : "";
    if (t === "iframe") { s.iframes++; ctx.warnings.push("Embedded iframe recorded as a note only (its contents are a separate document): " + (src || "(no src)")); return "[Embedded iframe" + (label ? ": " + label : "") + (src ? " " + src : "") + "]"; }
    if (t === "canvas") { s.canvases++; ctx.warnings.push("Canvas drawing found; its pixels are not in Markdown" + (label ? " (" + label + ")" : "")); return "[Canvas drawing" + (label ? ": " + label : "") + "]"; }
    if (t === "video") { s.videos++; ctx.warnings.push("Video recorded as a note only" + (src ? ": " + src : "")); return "[Video" + (label ? ": " + label : "") + (src ? " " + src : "") + "]"; }
    s.audios++; return "[Audio" + (src ? " " + src : "") + "]";
  }

  function linkMd(el, inner, ctx) {
    var s = ctx.stats;
    var href = attr(el, "href") || "";
    if (!href || /^javascript:/i.test(href)) return inner;
    href = absUrl(href, ctx.baseUrl);
    s.links++;
    var label = collapse(inner.replace(/\n+/g, " "));
    if (!label || /^!\[[^\]]*\]\([^)]*\)(\s*\([^)]*\))?$/.test(label) && !collapse(label.replace(/!\[[^\]]*\]/g, "").replace(/\([^)]*\)/g, ""))) {
      var hadImage = /^!\[/.test(label);
      if (!hadImage) {
        s.empty_label_links++;
        var srcName = "", cand = [["aria-label", attr(el, "aria-label")], ["title", attr(el, "title")]];
        var im = qs(el, "img[alt]"); if (im) cand.push(["image alt", attr(im, "alt")]);
        for (var i = 0; i < cand.length && !label; i++) { if (collapse(cand[i][1])) { label = collapse(cand[i][1]); srcName = cand[i][0]; } }
        if (!label) { label = hostOf(href) || href; srcName = "hostname"; }
        s.empty_label_links_fixed++;
        bump(s.empty_label_link_sources, srcName);
      }
    }
    return "[" + mdLinkText(label) + "](" + href.replace(/\)/g, "%29").replace(/ /g, "%20") + ")";
  }

  function inline(node, ctx) {
    if (!node) return "";
    if (node.nodeType === 3) return String(node.nodeValue || "").replace(/\s+/g, " ");
    if (node.nodeType === 11 || node.nodeType === 9) return kids(node).map(function (c) { return inline(c, ctx); }).join("");
    if (node.nodeType !== 1) return "";
    var el = node, t = tagOf(el), s = ctx.stats;
    if (SKIP_TAGS[t]) return "";
    if (el.__xaeChrome) { s.chrome_elements_removed++; return ""; }
    if (isHidden(el, ctx.win)) { s.hidden_skipped++; return ""; }
    if (t === "br") return "\n";
    if (t === "wbr") return "";
    if (t === "svg") return svgLabel(el, ctx);
    if (t === "img") return imageMd(el, ctx);
    if (t === "iframe" || t === "canvas" || t === "video" || t === "audio") return embedNote(el, ctx);
    if (t === "button") { s.buttons_skipped++; return ""; }
    if (t === "code") {
      var c = txt(el).replace(/\n/g, " ");
      if (!c.trim()) return "";
      var tick = c.indexOf("`") >= 0 ? "``" : "`", pad = c.indexOf("`") >= 0 ? " " : "";
      return tick + pad + c + pad + tick;
    }
    var mathTex = null;
    if ((t === "span" || t === "mjx-container" || t === "math") && (/\bkatex\b|MathJax/.test(classes(el)) || t === "math")) mathTex = qs(el, 'annotation[encoding="application/x-tex"]');
    if (mathTex) { s.math++; return " $" + collapse(txt(mathTex)) + "$ "; }
    var inner = kids(el).map(function (k) { return inline(k, ctx); }).join("");
    if (el.shadowRoot) { s.shadow_roots++; inner += kids(el.shadowRoot).map(function (k) { return inline(k, ctx); }).join(""); }
    if (t === "a") return linkMd(el, inner, ctx);
    if (t === "strong" || t === "b") { var b = inner.trim(); return b ? ( /^\s/.test(inner) ? " " : "") + "**" + b + "**" + (/\s$/.test(inner) ? " " : "") : inner; }
    if (t === "em" || t === "i") { var e2 = inner.trim(); return e2 ? (/^\s/.test(inner) ? " " : "") + "*" + e2 + "*" + (/\s$/.test(inner) ? " " : "") : inner; }
    if (t === "del" || t === "s" || t === "strike") { var d = inner.trim(); return d ? "~~" + d + "~~" : ""; }
    return inner;
  }

  var LANGS = /^(bash|sh|shell|zsh|console|terminal|python|python3|py|javascript|js|typescript|ts|jsx|tsx|html|css|json|xml|yaml|yml|toml|sql|c|cpp|c\+\+|csharp|c#|java|kotlin|swift|go|rust|ruby|php|perl|r|matlab|text|plaintext|txt|markdown|md|csv|tsv|diff|dockerfile|makefile|latex|tex|lua|scala|dart|powershell|batch|ini|asm|assembly|haskell|elixir|erlang|clojure|julia|vb|fortran|pascal|prolog|lisp|scheme|graphql|proto|nginx|vim|sed|awk)$/i;
  function normLang(l) {
    l = String(l || "").toLowerCase();
    if (l === "python3" || l === "py") return "python";
    if (l === "plaintext" || l === "txt") return "text";
    if (l === "console" || l === "terminal") return "bash";
    return l;
  }
  function langOfLabelElement(el) {
    if (!el || el.nodeType !== 1 || qs(el, "pre, code")) return "";
    var lt = collapse(txt(el));
    return lt && lt.length <= 16 && LANGS.test(lt) ? lt : "";
  }

  function codeBlock(pre, ctx, labelLang) {
    var s = ctx.stats;
    s.code_blocks++;
    var code = qs(pre, "code") || pre;
    var lang = "";
    var cls = classes(code) + " " + classes(pre);
    var m = /(?:language-|lang-)([A-Za-z0-9+#_\-]+)/.exec(cls);
    var dl = attr(code, "data-language") || attr(pre, "data-language") || attr(code, "data-lang") || attr(pre, "data-lang");
    if (m) { lang = m[1]; s.code_language_from_class++; }
    else if (dl && LANGS.test(dl)) { lang = dl; s.code_language_from_class++; }
    else if (labelLang) { lang = labelLang; s.code_language_from_label++; }
    else {
      // A header shown just before the <pre>, possibly one wrapper up (Google shows "bash" there).
      var p = pre, hops = 0, prev = null;
      while (hops < 3 && p) { prev = p.previousElementSibling; if (prev) break; p = p.parentElement; hops++; if (p && /^(li|blockquote|body)$/.test(tagOf(p))) break; }
      var lab = langOfLabelElement(prev);
      if (!lab && prev) { var innerLab = elemKids(prev).filter(function (c) { return langOfLabelElement(c); })[0]; if (innerLab && collapse(txt(prev)).length <= 40) lab = langOfLabelElement(innerLab); }
      if (lab) { lang = lab; s.code_language_from_label++; }
    }
    if (!lang) s.code_blocks_without_language++;
    lang = normLang(lang);
    var body = txt(code).replace(/\n$/, "");
    var fence = "```"; while (body.indexOf(fence) >= 0) fence += "`";
    return "\n" + fence + lang + "\n" + body + "\n" + fence + "\n";
  }

  function tableRows(table) {
    return qsa(table, "tr").filter(function (tr) { var p = tr.parentElement; while (p && p !== table) { if (tagOf(p) === "table") return false; p = p.parentElement; } return true; });
  }
  function splitPipeRow(line) {
    var s = line.trim().replace(/^\|/, "").replace(/\|$/, "");
    var out = [], cur = "", esc = false;
    for (var i = 0; i < s.length; i++) {
      var ch = s[i];
      if (esc) { cur += ch; esc = false; }
      else if (ch === "\\") { cur += ch; esc = true; }
      else if (ch === "|") { out.push(cur.trim()); cur = ""; }
      else cur += ch;
    }
    out.push(cur.trim());
    return out;
  }
  function cellText(s) { return collapse(String(s).replace(/\\|/g, "|")); }

  /* rows: array of arrays of cell strings, first row is the header. */
  function renderTable(rows, ctx) {
    var s = ctx.stats;
    s.tables++;
    if (!rows.length) return "";
    if (ctx.mode === "xae") {
      s.tables_converted_to_lists++;
      var head = rows[0], out = ["", "Table " + s.tables + " (converted from a table to a list for X Article Editor):", ""];
      if (rows.length === 1) head.forEach(function (c) { out.push("- " + c); });
      for (var r = 1; r < rows.length; r++) {
        var first = rows[r][0] || "";
        out.push("- Row " + r + (first ? " (" + (head[0] || "Column 1") + ": " + first + ")" : "") + ":");
        for (var c = 0; c < Math.max(head.length, rows[r].length); c++) {
          if (c === 0 && first) continue;
          out.push("  - " + (head[c] || ("Column " + (c + 1))) + ": " + (rows[r][c] === undefined ? "" : rows[r][c]));
        }
      }
      out.push("");
      return out.join("\n") + "\n";
    }
    var width = Math.max.apply(null, rows.map(function (r) { return r.length; }));
    function line(r) { var a = []; for (var i = 0; i < width; i++) a.push(String(r[i] === undefined ? "" : r[i]).replace(/\|/g, "\\|")); return "| " + a.join(" | ") + " |"; }
    var sep = []; for (var k = 0; k < width; k++) sep.push("---");
    return "\n" + [line(rows[0]), "| " + sep.join(" | ") + " |"].concat(rows.slice(1).map(line)).join("\n") + "\n\n";
  }

  var BLOCKS = { p: 1, div: 1, section: 1, article: 1, main: 1, header: 1, footer: 1, aside: 1, ul: 1, ol: 1, li: 1, pre: 1, table: 1, blockquote: 1, hr: 1, figure: 1, figcaption: 1, dl: 1, h1: 1, h2: 1, h3: 1, h4: 1, h5: 1, h6: 1, details: 1, summary: 1, "user-query": 1, "model-response": 1, "message-content": 1, form: 1, nav: 1, dialog: 1, fieldset: 1, center: 1, "response-container": 1, "model-response": 1 };
  function isBlockEl(el) { return !!BLOCKS[tagOf(el)]; }
  function hasBlockDescendant(el) {
    var e = elemKids(el);
    for (var i = 0; i < e.length; i++) { if (isBlockEl(e[i]) || /^(table|pre)$/.test(tagOf(e[i])) || hasBlockDescendant(e[i])) return true; }
    return false;
  }

  function blocks(container, ctx) {
    var out = "", inBuf = "";
    function flush() { var t = inBuf.replace(/[ \t]+\n/g, "\n").trim(); if (t) out += "\n" + t + "\n"; inBuf = ""; }
    var children = kids(container);
    var skipNextLabel = false;
    for (var i = 0; i < children.length; i++) {
      var n = children[i];
      if (n.nodeType === 3) { inBuf += String(n.nodeValue || "").replace(/\s+/g, " "); continue; }
      if (n.nodeType !== 1) continue;
      var t = tagOf(n), s = ctx.stats;
      if (SKIP_TAGS[t]) continue;
      if (n.__xaeChrome) { s.chrome_elements_removed++; continue; }
      if (isHidden(n, ctx.win)) { s.hidden_skipped++; continue; }
      if (t === "svg") { var sv = svgLabel(n, ctx); if (sv) inBuf += sv; continue; }
      if (t === "nav" && ctx.platform !== "generic") { s.chrome_elements_removed++; continue; }
      if (t === "button") { s.buttons_skipped++; continue; }
      // a bare language label right before a code block is folded into the fence by codeBlock
      if (langOfLabelElement(n) && nextElementSkippingText(children, i) && isPreLike(nextElementSkippingText(children, i))) { continue; }
      if (t === "iframe" || t === "canvas" || t === "video" || t === "audio") { flush(); out += "\n" + embedNote(n, ctx) + "\n"; continue; }
      if (!isBlockEl(n) && !hasBlockDescendant(n)) {
        inBuf += inline(n, ctx);
        continue;
      }
      flush();
      if (/^h[1-6]$/.test(t)) { s.headings++; out += "\n" + new Array(+t[1] + 1).join("#") + " " + collapse(inline(n, ctx)) + "\n"; continue; }
      if (t === "pre") { out += codeBlock(n, ctx, ""); continue; }
      if (t === "table") {
        var rows = tableRows(n).map(function (tr) { return elemKids(tr).filter(function (c) { return /^t[dh]$/.test(tagOf(c)); }).map(function (c) { return collapse(inline(c, ctx)); }); });
        out += renderTable(rows, ctx);
        continue;
      }
      if (t === "ul" || t === "ol") { out += "\n" + listMd(n, ctx, 0); continue; }
      if (t === "blockquote") { var bq = blocks(n, ctx).trim(); out += "\n" + bq.split("\n").map(function (l) { return l ? "> " + l : ">"; }).join("\n") + "\n"; continue; }
      if (t === "hr") { out += "\n---\n"; continue; }
      if (t === "dl") { elemKids(n).forEach(function (c) { var ct = collapse(inline(c, ctx)); if (tagOf(c) === "dt") out += "\n**" + ct + "**\n"; else out += ": " + ct + "\n"; }); continue; }
      if (t === "li") { out += "\n- " + collapse(inline(n, ctx)) + "\n"; continue; }
      var innerBlocks = blocks(n, ctx);
      if (n.shadowRoot) { s.shadow_roots++; innerBlocks += blocks(n.shadowRoot, ctx); }
      // a wrapper whose only content is a code block with a label: handled inside
      out += innerBlocks;
    }
    if (container.shadowRoot && container.nodeType === 1) { ctx.stats.shadow_roots++; flush(); out += blocks(container.shadowRoot, ctx); }
    flush();
    return out;
  }
  function nextElementSkippingText(children, i) {
    for (var j = i + 1; j < children.length; j++) {
      if (children[j].nodeType === 3 && !String(children[j].nodeValue || "").trim()) continue;
      return children[j].nodeType === 1 ? children[j] : null;
    }
    return null;
  }
  function isPreLike(el) { return tagOf(el) === "pre" || (!!qs(el, "pre") && collapse(txt(el)).length < 100000 && elemKids(el).some(function (c) { return tagOf(c) === "pre" || !!qs(c, "pre"); })); }

  function listMd(list, ctx, level) {
    var ordered = tagOf(list) === "ol", idx = parseInt(attr(list, "start") || "1", 10) || 1, out = "";
    elemKids(list).forEach(function (li) {
      if (tagOf(li) === "ul" || tagOf(li) === "ol") { out += listMd(li, ctx, level + 1); return; }
      if (tagOf(li) !== "li") return;
      if (isHidden(li, ctx.win)) { ctx.stats.hidden_skipped++; return; }
      var marker = ordered ? (idx++) + ". " : "- ";
      var pad = new Array(level * 2 + 1).join(" ");
      var sub = "", buf = "";
      kids(li).forEach(function (c) {
        if (c.nodeType === 1 && /^(ul|ol)$/.test(tagOf(c))) sub += listMd(c, ctx, level + 1);
        else if (c.nodeType === 1 && tagOf(c) === "pre") buf += " " + txt(c).replace(/\n/g, " ") + " ";
        else if (c.nodeType === 1 && /^(p|div|table|blockquote)$/.test(tagOf(c))) buf += " " + (tagOf(c) === "table" ? collapse(txt(c)) : blocks({ nodeType: 11, childNodes: [c], shadowRoot: null }, ctx).trim().replace(/\n+/g, " ")) + " ";
        else buf += inline(c, ctx);
      });
      out += pad + marker + buf.replace(/\s+/g, " ").trim() + "\n" + sub;
    });
    return out + (level === 0 ? "\n" : "");
  }

  /* ------------------------------------------------------------ chrome text rules */
  function isChromeLine(line) {
    var t = collapse(line);
    if (!t) return false;
    if (/^\[Skip to [^\]]*\]\(/.test(t)) return true;
    if (/^#{1,6}\s+(Notebooks|Shared)\s*$/i.test(t)) return true;
    if (/^(show allshow less|manage your favorites|transcribing\.\.\.|add files, tools, and select a model|copied to clipboard\.|ai mode response is ready|0 files)$/i.test(t)) return true;
    if (/^Waiting\.\.\.Speak now/i.test(t)) return true;
    return false;
  }
  function isBottomOnlyChrome(line) {
    var t = collapse(line);
    return /^(microphone|stop|send|ask about|my ad center|cart|google apps|google account|google membership|recent|settings|notebooks)$/i.test(t) ||
      /^Please check your microphone/i.test(t) || /^No Internet connection/i.test(t) || /^Voice search has been turned off/i.test(t) || /voice search not available/i.test(t) ||
      /^(Richard K Collins)$/.test(t) || /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(t);
  }
  function chromeLabel(l) { var t = collapse(l).replace(/\]\(.*$/, "]"); return t.length > 50 ? t.slice(0, 50) + "..." : t; }

  /* ------------------------------------------------------------ platform extraction */
  function mkCtx(opts, platform) {
    return { stats: newStats(), notes: [], warnings: [], mode: opts.mode === "xae" ? "xae" : "archive", baseUrl: opts.url || "", win: opts.window || null, platform: platform };
  }
  function titleFromDoc(doc, platform) {
    if (platform === "aimode") {
      var hs = qsa(doc, "h1");
      for (var i = 0; i < hs.length; i++) { var m = /^AI Mode Conversation:\s*(.*)$/i.exec(collapse(txt(hs[i]))); if (m && m[1]) return m[1]; }
    }
    var t = collapse(doc.title || "");
    t = t.replace(/\s*[\-\u2013|]\s*(Google Gemini|Gemini|ChatGPT|Grok|Google Search|Google)\s*$/i, "").replace(/^(ChatGPT|Gemini|Grok)\s*[\-\u2013|]\s*/i, "");
    if (!t || /^(gemini|chatgpt|grok|google|new chat|new conversation)$/i.test(t)) { var h = qs(doc, "h1"); if (h) t = collapse(txt(h)); }
    return t || "AI conversation";
  }
  function topLevel(list) {
    return list.filter(function (el) { var p = el.parentElement; while (p) { if (list.indexOf(p) >= 0) return false; p = p.parentElement; } return true; });
  }
  function speakerHeading(role, platform, n) {
    return "## " + (role === "user" ? "User" : "Assistant (" + (PLATFORM_NAMES[platform] || "AI") + ")") + ", turn " + n;
  }
  function turnsToBody(turns, platform, title) {
    var out = "# " + (PLATFORM_NAMES[platform] || "AI") + " Conversation: " + title + "\n";
    var un = 0, an = 0;
    turns.forEach(function (t) {
      var n = t.role === "user" ? ++un : ++an;
      out += "\n" + speakerHeading(t.role, platform, n) + "\n\n" + t.md.trim() + "\n";
    });
    return { body: out, user: un, assistant: an };
  }

  function extractGemini(doc, ctx) {
    var els = topLevel(qsa(doc, "user-query, model-response"));
    var turns = els.map(function (el) {
      var role = tagOf(el) === "user-query" ? "user" : "assistant";
      var scope = role === "user" ? (qs(el, ".query-text, .query-content") || el) : (qs(el, ".markdown, message-content") || el);
      return { role: role, md: blocks(scope, ctx) };
    });
    return { turns: turns, method: "gemini-md-v1 turn elements user-query and model-response (found " + els.length + ")", title: titleFromDoc(doc, "gemini") };
  }
  function extractChatGPT(doc, ctx) {
    var els = topLevel(qsa(doc, "[data-message-author-role]"));
    var turns = [];
    els.forEach(function (el) {
      var r = (attr(el, "data-message-author-role") || "").toLowerCase();
      if (r !== "user" && r !== "assistant") { ctx.notes.push("Skipped a message with role \"" + r + "\" (not user or assistant)"); return; }
      turns.push({ role: r, md: blocks(el, ctx) });
    });
    return { turns: turns, method: "chatgpt-md-v1 turn elements [data-message-author-role] (found " + els.length + ")", title: titleFromDoc(doc, "chatgpt") };
  }
  function extractGrok(doc, ctx) {
    var els = topLevel(qsa(doc, '[data-testid="user-message"], [data-testid="assistant-message"]'));
    var used = '[data-testid="user-message"], [data-testid="assistant-message"]';
    if (!els.length) { els = topLevel(qsa(doc, ".message-bubble")); used = ".message-bubble"; }
    var turns = [];
    els.forEach(function (el, k) {
      var role = "", dt = attr(el, "data-testid") || "";
      if (/user/.test(dt)) role = "user"; else if (/assistant|grok/.test(dt)) role = "assistant";
      if (!role) {
        var p = el, hops = 0;
        while (p && hops < 4 && !role) {
          var c = classes(p) + " " + (attr(p, "data-role") || "");
          if (/\buser\b|items-end/i.test(c)) role = "user"; else if (/assistant|grok|items-start/i.test(c)) role = "assistant";
          p = p.parentElement; hops++;
        }
      }
      if (!role) { role = (turns.length && turns[turns.length - 1].role === "user") ? "assistant" : "user"; ctx.warnings.push("Grok message " + (k + 1) + ": the page does not mark the speaker; assumed " + role + " by alternation"); }
      turns.push({ role: role, md: blocks(el, ctx) });
    });
    if (!turns.length) { var g = extractGeneric(doc, ctx); g.method = "grok-md-v1 found no Grok message elements; " + g.method; ctx.warnings.push("No Grok message elements matched; used the generic fallback"); return g; }
    return { turns: turns, method: "grok-md-v1 message elements " + used + " (found " + els.length + ")", title: titleFromDoc(doc, "grok") };
  }
  function extractGeneric(doc, ctx) {
    var root = qs(doc, "main") || qs(doc, '[role="main"]') || qs(doc, "article") || doc.body || doc.documentElement;
    var md = blocks(root, ctx);
    ctx.warnings.push("Generic fallback: the page is not a known AI chat site (or its messages were not found), so the main content was exported as one block without speaker turns");
    return { turns: [{ role: "assistant", md: md }], method: "generic-md-v1 main content (" + (tagOf(root) || "document") + ")", title: titleFromDoc(doc, "generic"), generic: true };
  }

  function markChrome(el) { try { el.__xaeChrome = true; } catch (e) { /* ignore */ } }
  var FOLLOWING = 4;

  /* Google Search AI Mode: headings carry the structure: h1 "AI Mode Conversation: ...",
     h2 "You said:" / "You sent:", h3 "AI Mode reply for ...". Later turns in a long thread can lose the h2. */
  function extractAIMode(doc, ctx) {
    var root = qs(doc, '[role="main"]') || qs(doc, "main") || qs(doc, "#center_col") || doc.body;
    var title = titleFromDoc(doc, "aimode");
    var chromeEls = 0;
    qsa(root, "a").forEach(function (a) {
      if (/^\s*Skip to /i.test(txt(a)) || /^\s*Skip to /i.test(attr(a, "aria-label") || "")) { markChrome(a); chromeEls++; }
    });
    var firstConv = null;
    qsa(root, "h1").forEach(function (h) { if (!firstConv && /^AI Mode Conversation:/i.test(collapse(txt(h)))) firstConv = h; });
    if (firstConv) {
      qsa(root, "*").forEach(function (e) {
        if (e === firstConv || (e.contains && (e.contains(firstConv) || firstConv.contains(e)))) return;
        var pos = e.compareDocumentPosition ? e.compareDocumentPosition(firstConv) : 0;
        if (!(pos & FOLLOWING)) return;
        if (!collapse(txt(e)) && !qs(e, "img")) return;
        // mark only the top-most preceding element
        var par = e.parentElement;
        while (par && par !== root.parentElement) { if (par.__xaeChrome) return; par = par.parentElement; }
        markChrome(e); chromeEls++;
      });
    } else {
      ctx.warnings.push("No '# AI Mode Conversation:' heading found; the page chrome at the top could not be located by it");
    }
    var md = blocks(root, ctx);
    var cleaned = cleanAIModeLines(md, ctx);
    ctx.chromeElements = chromeEls;
    return { body: cleaned.body, rep: cleaned.rep, method: "aimode-md-v2 headings inside " + (attr(root, "role") === "main" ? '[role="main"]' : (tagOf(root) || "document")), title: title, aimode: true };
  }

  /* ------------------------------------------------------------ AI Mode line cleanup (works on Markdown) */
  function fenceMap(lines) {
    var inF = false, fence = "", map = [];
    lines.forEach(function (l) {
      var m = /^\s*(`{3,})([^`]*)$/.exec(l); /* a backtick fence info string cannot contain backticks; ~~~^^^ tracebacks are not fences */
      if (!inF && m) { map.push("open"); inF = true; fence = m[1][0]; return; }
      if (inF && m && m[1][0] === fence && !m[2].trim()) { map.push("close"); inF = false; return; }
      map.push(inF ? "in" : "out");
    });
    return map;
  }

  function cleanAIModeLines(md, ctx) {
    var rep = { chrome_lines_removed: 0, chrome_removed_detail: {}, caution_lines_removed: 0, code_fence_languages_added: 0, empty_label_links_fixed: 0,
      user_headers_reconstructed: 0, user_headers_present: 0, reply_headings: 0, reply_headings_chrome_trimmed: 0, tables: 0, tables_converted_to_lists: 0,
      top_chrome_removed: 0, bottom_chrome_removed: 0, highlight_markers_removed: 0, reconstructed_list: [] };
    function rm(label) { rep.chrome_lines_removed++; bump(rep.chrome_removed_detail, label); }
    var lines = String(md).replace(/\r\n?/g, "\n").split("\n");
    var fm = fenceMap(lines), i, j;

    // 1. top chrome before "# AI Mode Conversation:"
    var start = -1;
    for (i = 0; i < lines.length && i < 80; i++) { if (fm[i] === "out" && /^# AI Mode Conversation:/i.test(lines[i])) { start = i; break; } }
    if (start > 0) {
      for (j = 0; j < start; j++) if (lines[j].trim()) rep.top_chrome_removed++;
      rep.chrome_lines_removed += rep.top_chrome_removed;
      lines = lines.slice(start); fm = fm.slice(start);
    }

    // 2. bottom chrome: from the first "[Skip to previous prompt]" or "# Shared" after the last reply heading
    var lastReply = -1;
    for (i = 0; i < lines.length; i++) if (fm[i] === "out" && /^### AI Mode reply for /.test(lines[i])) lastReply = i;
    if (lastReply >= 0) {
      var end = -1;
      for (i = lastReply + 1; i < lines.length; i++) {
        if (fm[i] !== "out") continue;
        var tt = lines[i].trim();
        if (/^\[Skip to previous prompt\]/.test(tt) || /^# Shared\s*$/.test(tt)) { end = i; break; }
      }
      if (end >= 0) {
        var kept = [];
        for (i = end; i < lines.length; i++) {
          var L = lines[i];
          if (fm[i] !== "out") { kept.push(L); continue; }
          if (!L.trim()) { kept.push(""); continue; }
          if (isChromeLine(L) || isBottomOnlyChrome(L)) { rep.bottom_chrome_removed++; rep.chrome_lines_removed++; bump(rep.chrome_removed_detail, "bottom page chrome"); continue; }
          kept.push(L);
        }
        lines = lines.slice(0, end).concat(kept);
        fm = fenceMap(lines);
      }
    }

    // 2b. composer / account menu lines that sit inside a page-chrome cluster (between a chrome anchor
    //     such as "# Shared" or "[Skip to previous prompt]" and the next user prompt or reply heading)
    var cluster = false;
    for (i = 0; i < lines.length; i++) {
      if (fm[i] !== "out") { if (fm[i] === "open") cluster = false; continue; }
      var tc = lines[i].trim();
      if (!tc) continue;
      if (/^# Shared\s*$/i.test(tc) || /^\[Skip to previous prompt\]/.test(tc)) { cluster = true; continue; }
      if (!cluster) continue;
      if (isBottomOnlyChrome(lines[i]) || isChromeLine(lines[i])) { lines[i] = null; rep.chrome_lines_removed++; bump(rep.chrome_removed_detail, "composer or account menu inside a chrome block"); continue; }
      cluster = false;
    }
    lines = lines.filter(function (l) { return l !== null; });
    fm = fenceMap(lines);

    // 3. chrome lines anywhere outside fences, and "Use code with caution."
    var out = [];
    for (i = 0; i < lines.length; i++) {
      if (fm[i] !== "out") { out.push(lines[i]); continue; }
      var tr = lines[i].trim();
      if (/^Use code with caution\.?$/.test(tr)) { rep.caution_lines_removed++; continue; }
      if (isChromeLine(lines[i])) { rm("page chrome: " + chromeLabel(lines[i])); continue; }
      out.push(lines[i]);
    }
    lines = out; fm = fenceMap(lines);

    // 3b. "[Highlight start]" / "[Highlight end]" markers left by Google's text highlighting
    lines = lines.map(function (l, ix) {
      if (fm[ix] === "in" || fm[ix] === "open" || fm[ix] === "close") return l;
      return l.replace(/\s*\[Highlight (start|end)\]\s*/g, function (m) { rep.highlight_markers_removed++; return " "; }).replace(/^(\s*(?:[-*]|\d+\.)\s)\s+/, "$1").replace(/\s+$/, "");
    });

    // 4. code language label on a bare line before an opening fence without a language
    out = [];
    for (i = 0; i < lines.length; i++) {
      if (fm[i] === "open" && /^\s*```\s*$/.test(lines[i])) {
        var p = out.length - 1; while (p >= 0 && !out[p].trim()) p--;
        if (p >= 0 && LANGS.test(out[p].trim()) && !/^\s*[-*>#]/.test(out[p])) {
          var lab = out[p].trim();
          out.length = p;
          lines[i] = "```" + normLang(lab);
          rep.code_fence_languages_added++;
        }
      }
      out.push(lines[i]);
    }
    lines = out; fm = fenceMap(lines);

    // 4b. a language label line left above a fence that already has that language (label nested in a header)
    out = [];
    fm = fenceMap(lines);
    for (i = 0; i < lines.length; i++) {
      if (fm[i] === "out" && LANGS.test(lines[i].trim()) && !/^\s*[-*>#]/.test(lines[i])) {
        var q = i + 1; while (q < lines.length && !lines[q].trim()) q++;
        var mq = q < lines.length && fm[q] === "open" ? /^\s*`{3,}\s*([A-Za-z0-9+#_\-]+)\s*$/.exec(lines[q]) : null;
        if (mq && normLang(mq[1]) === normLang(lines[i].trim())) { rep.code_label_lines_removed = (rep.code_label_lines_removed || 0) + 1; continue; }
      }
      out.push(lines[i]);
    }
    lines = out; fm = fenceMap(lines);

    // 4c. trailing composer chrome at the very end (the DOM export removes the "Skip to" links before this step)
    var last = lines.length - 1;
    while (last >= 0) {
      if (fm[last] !== "out") break;
      if (!lines[last].trim() || isChromeLine(lines[last]) || isBottomOnlyChrome(lines[last])) {
        if (lines[last].trim()) { rep.bottom_chrome_removed++; rep.chrome_lines_removed++; }
        last--; continue;
      }
      break;
    }
    lines = lines.slice(0, last + 1); fm = fenceMap(lines);

    // 5. empty-label links: hostname fallback (aria-label/title are used earlier when reading the DOM)
    lines = lines.map(function (l, ix) {
      if (fm[ix] === "in" || fm[ix] === "open") return l;
      return l.replace(/(^|[^!])\[\s*\]\(([^)\s]+)\)/g, function (m, pre, url) {
        rep.empty_label_links_fixed++;
        return pre + "[" + (hostOf(url) || url) + "](" + url + ")";
      });
    });

    // 6. reply headings that swallowed page chrome
    lines = lines.map(function (l, ix) {
      if (fm[ix] !== "out" || !/^### AI Mode reply for /.test(l)) return l;
      var m = /^(### AI Mode reply for .*?)(\s+# Shared\b|\s+\[Skip to |\s+Show allShow less\b)/.exec(l);
      if (m) { rep.reply_headings_chrome_trimmed++; return m[1].trim(); }
      return l;
    });

    // 7. rebuild missing user-turn headers
    lines = reconstructUserHeaders(lines, fm, rep);
    fm = fenceMap(lines);

    // 8. tables (XAE-Safe mode rewrites them as lists)
    lines = convertTablesInLines(lines, fm, ctx.mode, rep);

    var body = lines.join("\n").replace(/[ \t]+$/gm, "").replace(/\n{3,}/g, "\n\n").trim() + "\n";
    return { body: body, rep: rep };
  }

  function reconstructUserHeaders(lines, fm, rep) {
    var idxs = [], i, j, r;
    for (i = 0; i < lines.length; i++) if (fm[i] === "out" && /^### AI Mode reply for /.test(lines[i])) idxs.push(i);
    rep.reply_headings = idxs.length;
    var inserts = [];
    for (r = 0; r < idxs.length; r++) {
      var at = idxs[r];
      var prompt = lines[at].replace(/^### AI Mode reply for /, "").trim();
      var prevReply = r > 0 ? idxs[r - 1] : -1;
      var hasHeader = false, kind = "said";
      for (j = at - 1; j > prevReply; j--) {
        if (fm[j] !== "out") continue;
        var m = /^## You (said|sent):\s*(.*)$/.exec(lines[j]);
        if (m) { hasHeader = true; break; }
      }
      if (hasHeader) { rep.user_headers_present++; continue; }
      var found = -1, np = norm(prompt);
      for (j = at - 1; j > prevReply; j--) {
        if (fm[j] !== "out" || !lines[j].trim()) continue;
        var nl = norm(lines[j].replace(/^#+\s*/, ""));
        if (!nl || /^\d{1,2}:\d{2}\s*[ap]m$/.test(nl)) continue;
        if (nl === np || (nl.length >= 8 && (np.indexOf(nl) === 0 || nl.indexOf(np) === 0)) || (nl.length > 20 && np.indexOf(nl.slice(0, 40)) === 0)) { found = j; break; }
      }
      // file uploads are labelled "You sent:"
      if (found >= 0 && /\.(md|pdf|txt|png|jpe?g|csv|tsv|docx?)$/i.test(lines[found].trim()) && lines[found].trim().length < 200) kind = "sent";
      if (found >= 0) inserts.push({ at: found, text: "## You " + kind + ": " + lines[found].trim().replace(/^#+\s*/, ""), how: "matched the prompt text shown above the reply" });
      else inserts.push({ at: at, text: "## You said: " + prompt, how: "taken from the reply heading, because the prompt text was not found above it" });
      rep.user_headers_reconstructed++;
    }
    var out = lines.slice();
    inserts.sort(function (a, b) { return b.at - a.at; });
    inserts.forEach(function (ins) {
      out.splice(ins.at, 0, ins.text, "");
      rep.reconstructed_list.push(ins.text.replace(/^## /, "").slice(0, 110) + " (" + ins.how + ")");
    });
    rep.reconstructed_list.reverse();
    return out;
  }

  function isTableSep(l) { return /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l) && /-/.test(l) && /\|/.test(l); }
  function convertTablesInLines(lines, fm, mode, rep) {
    var out = [];
    for (var i = 0; i < lines.length; i++) {
      if (fm[i] === "out" && /^\s*\|.*\|\s*$/.test(lines[i]) && i + 1 < lines.length && isTableSep(lines[i + 1])) {
        var rows = [splitPipeRow(lines[i]).map(cellText)];
        var j = i + 2;
        while (j < lines.length && fm[j] === "out" && /^\s*\|.*\|\s*$/.test(lines[j])) { rows.push(splitPipeRow(lines[j]).map(cellText)); j++; }
        rep.tables++;
        if (mode === "xae") {
          var fake = { stats: { tables: rep.tables - 1, tables_converted_to_lists: 0 }, mode: "xae" };
          var rendered = renderTable(rows, fake);
          rep.tables_converted_to_lists += fake.stats.tables_converted_to_lists;
          out.push(rendered.replace(/^\n/, "").replace(/\n$/, ""));
        } else {
          for (var k = i; k < j; k++) out.push(lines[k]);
        }
        i = j - 1;
        continue;
      }
      out.push(lines[i]);
    }
    return out;
  }

  /* ------------------------------------------------------------ counts on a Markdown text */
  function countBody(body) {
    var lines = String(body).split("\n"), fm = fenceMap(lines);
    var c = { headings: 0, code_blocks: 0, tables: 0, links: 0, images: 0, empty_label_links: 0, pipe_table_lines: 0, user_turns: 0, assistant_turns: 0, table_lists: 0 };
    for (var i = 0; i < lines.length; i++) {
      if (fm[i] === "open") { c.code_blocks++; continue; }
      if (fm[i] !== "out") continue;
      var l = lines[i];
      if (/^#{1,6}\s/.test(l)) c.headings++;
      if (/^## You (said|sent):/.test(l) || /^## User, turn \d+/.test(l)) c.user_turns++;
      if (/^### AI Mode reply for /.test(l) || /^## Assistant \(.*\), turn \d+/.test(l)) c.assistant_turns++;
      if (/^\s*\|.*\|\s*$/.test(l)) c.pipe_table_lines++;
      if (isTableSep(l) && i > 0 && /^\s*\|/.test(lines[i - 1])) c.tables++;
      if (/^Table \d+ \(converted from a table to a list for X Article Editor\):$/.test(l)) c.table_lists++;
      var re = /(^|[^!\\])\[([^\]]*)\]\(([^)]+)\)/g, m;
      while ((m = re.exec(l))) { c.links++; if (!m[2].trim()) c.empty_label_links++; }
      var im = l.match(/!\[[^\]]*\]\(/g); if (im) c.images += im.length;
    }
    return c;
  }

  /* ------------------------------------------------------------ digests and time */
  async function digest(alg, text) {
    var subtle = (typeof crypto !== "undefined" && crypto.subtle) ? crypto.subtle : null;
    if (!subtle) throw new Error("Web Crypto (crypto.subtle) is not available on this page");
    var buf = await subtle.digest(alg, new TextEncoder().encode(String(text)));
    return Array.prototype.map.call(new Uint8Array(buf), function (b) { return (b < 16 ? "0" : "") + b.toString(16); }).join("");
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function timeInfo(d, tzOverride) {
    d = d || new Date();
    var tz = tzOverride || "";
    try { if (!tz) tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { tz = ""; }
    var off = -d.getTimezoneOffset(), sign = off >= 0 ? "+" : "-", ao = Math.abs(off);
    var offs = "UTC" + sign + pad(Math.floor(ao / 60)) + ":" + pad(ao % 60);
    var abbr = "", local = "";
    try {
      var parts = new Intl.DateTimeFormat("en-US", { timeZone: tz || undefined, timeZoneName: "short", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(d);
      var g = {}; parts.forEach(function (p) { g[p.type] = p.value; });
      abbr = g.timeZoneName || "";
      local = g.year + "-" + g.month + "-" + g.day + " " + g.hour + ":" + g.minute + ":" + g.second;
      // offset for the chosen zone
      var asUTC = Date.UTC(+g.year, +g.month - 1, +g.day, +g.hour, +g.minute, +g.second);
      var diff = Math.round((asUTC - Math.floor(d.getTime() / 1000) * 1000) / 60000);
      sign = diff >= 0 ? "+" : "-"; ao = Math.abs(diff);
      offs = "UTC" + sign + pad(Math.floor(ao / 60)) + ":" + pad(ao % 60);
    } catch (e) {
      local = d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
    }
    return { utc: d.toISOString().replace(/\.\d{3}Z$/, "Z"), local: local, abbr: abbr, tz: tz, offset: offs, date: local.slice(0, 10) };
  }

  function slugify(title, maxLen) {
    var s = String(title || "");
    try { s = s.normalize("NFKD").replace(/[\u0300-\u036f]/g, ""); } catch (e) { /* ignore */ }
    s = s.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase();
    maxLen = maxLen || 60;
    if (s.length > maxLen) { s = s.slice(0, maxLen); var cut = s.lastIndexOf("-"); if (cut > 20) s = s.slice(0, cut); s = s.replace(/-+$/, ""); }
    return s || "ai-conversation";
  }
  function defaultFilename(title, platform, dateStr) {
    var prefix = { aimode: "ai-mode", gemini: "gemini", chatgpt: "chatgpt", grok: "grok", generic: "web-page" }[platform] || "ai";
    var slug = slugify(title);
    if (slug.indexOf(prefix) === 0) return slug + "-" + dateStr + ".md";
    return prefix + "-" + slug + "-" + dateStr + ".md";
  }
  function cleanFilename(name, fallback) {
    var s = String(name || "").trim().replace(/[\\\/:*?"<>|\x00-\x1f]+/g, "-").replace(/\s+/g, " ");
    if (!s) s = fallback || "ai-conversation.md";
    if (!/\.md$/i.test(s)) s += ".md";
    return s;
  }
  function oneLine(s) { return collapse(s); }
  function scrubUrl(url) { return String(url || "").replace(/([?&](?:access_token|auth|token|key|api_key|sig|signature)=)[^&#]+/gi, "$1[removed]"); }

  /* ------------------------------------------------------------ assembling the export */
  async function assemble(parts) {
    var body = parts.body.replace(/\n{3,}/g, "\n\n").trim() + "\n";
    var s256 = await digest("SHA-256", body), s512 = await digest("SHA-512", body);
    var ti = parts.time;
    var h = [];
    h.push("# format: ai-conversation-markdown");
    h.push("# version: " + VERSION);
    h.push("# export_mode: " + (parts.mode === "xae" ? "xae-safe (tables written as lists for X Article Editor)" : "full-archive (tables kept as Markdown tables)"));
    h.push("# source_url: " + oneLine(parts.url));
    h.push("# platform: " + (PLATFORM_NAMES[parts.platform] || parts.platform) + " (" + parts.platform + ")");
    h.push("# conversation_title: " + oneLine(parts.title));
    h.push("# captured_utc: " + ti.utc);
    h.push("# captured_local: " + ti.local + (ti.abbr ? " " + ti.abbr : "") + " (" + (ti.tz || "local time") + ", " + ti.offset + ")");
    h.push("# exporter: " + EXPORTER + " " + VERSION + " (" + parts.via + ")");
    h.push("# selector_version: " + (SELECTORS[parts.platform] || "generic-md-v1"));
    h.push("# capture_method: " + oneLine(parts.method));
    h.push("# turns_user: " + parts.userTurns);
    h.push("# turns_assistant: " + parts.assistantTurns);
    h.push("# " + (parts.rawLabel || "raw_dom") + "_bytes: " + parts.rawBytes);
    h.push("# " + (parts.rawLabel || "raw_dom") + "_chars: " + parts.rawChars);
    h.push("# markdown_body_bytes: " + utf8Length(body));
    h.push("# markdown_body_chars: " + body.length);
    h.push("# body_sha256: " + s256);
    h.push("# body_sha512: " + s512);
    h.push("# body_digest_covers: the text between the BEGIN and END CONVERSATION BODY marker lines, not including the marker lines or their line breaks");
    h.push("# license: text CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)");
    var notes = ["", "# Capture notes and audit trail", ""].concat(parts.notes).join("\n") + "\n";
    var md = h.join("\n") + "\n\n" + BODY_BEGIN + "\n" + body + BODY_END + "\n" + notes;
    return { markdown: md, body: body, sha256: s256, sha512: s512, filename: defaultFilename(parts.title, parts.platform, ti.date) };
  }

  function detailOf(o) { return Object.keys(o).map(function (k) { return k + ": " + o[k]; }).join("; ") || "none"; }

  function statNotes(st, counts, mode, rep) {
    var n = [];
    n.push("- Headings in body: " + counts.headings);
    n.push("- Code blocks: " + counts.code_blocks + (st ? " (language from a class: " + st.code_language_from_class + ", from a visible label: " + st.code_language_from_label + (rep ? ", from a bare label line: " + rep.code_fence_languages_added : "") + ", no language found: " + st.code_blocks_without_language + ")" : ""));
    n.push("- Tables: " + (counts.tables + counts.table_lists) + (mode === "xae" ? " (written as lists for X Article Editor: " + counts.table_lists + ")" : " (kept as Markdown tables)"));
    n.push("- Links: " + counts.links + "; empty-label links left: " + counts.empty_label_links);
    n.push("- Images in body: " + counts.images);
    return n;
  }

  /* Export from a live DOM document.
     opts: { document, url, mode: "archive"|"xae", via, now, timeZone, platform, window } */
  async function exportDocument(opts) {
    opts = opts || {};
    var doc = opts.document || document;
    var url = opts.url || (typeof location !== "undefined" ? location.href : "");
    var mode = opts.mode === "xae" ? "xae" : "archive";
    var platform = opts.platform || detectPlatform(url, doc);
    var ctx = mkCtx({ mode: mode, url: url, window: opts.window || doc.defaultView || null }, platform);
    var rawHtml = doc.documentElement ? doc.documentElement.outerHTML : "";
    var ex = platform === "gemini" ? extractGemini(doc, ctx) : platform === "chatgpt" ? extractChatGPT(doc, ctx) : platform === "grok" ? extractGrok(doc, ctx) : platform === "aimode" ? extractAIMode(doc, ctx) : extractGeneric(doc, ctx);
    var body, userTurns = 0, assistantTurns = 0, rep = null;
    if (ex.aimode) {
      body = ex.body; rep = ex.rep;
      var cb = countBody(body); userTurns = cb.user_turns; assistantTurns = cb.assistant_turns;
      if (!rep.reply_headings) ctx.warnings.push("No 'AI Mode reply for' headings were found; the AI Mode page structure may have changed, so check the body");
    } else if (ex.generic) {
      body = "# " + (platform === "generic" ? "Web Page" : PLATFORM_NAMES[platform] + " Conversation") + ": " + ex.title + "\n\n" + ex.turns[0].md.trim() + "\n";
    } else if (!ex.turns.length) {
      ctx.warnings.push("No conversation turns matched the " + platform + " selectors; exported the main content with the generic fallback instead");
      var g2 = extractGeneric(doc, ctx);
      ex.method += "; fallback: " + g2.method;
      body = "# " + PLATFORM_NAMES[platform] + " Conversation: " + ex.title + "\n\n" + g2.turns[0].md.trim() + "\n";
    } else {
      var tb = turnsToBody(ex.turns, platform, ex.title);
      body = tb.body; userTurns = tb.user; assistantTurns = tb.assistant;
      if (userTurns !== assistantTurns) ctx.notes.push("User turns (" + userTurns + ") and assistant turns (" + assistantTurns + ") differ; a conversation can start or end with either speaker, or a turn may not have rendered");
      ex.turns.forEach(function (t, i) { if (!t.md.trim()) ctx.warnings.push("Turn " + (i + 1) + " (" + t.role + ") has no text (image-only, still loading, or unloaded by the page)"); });
    }
    body = body.replace(/[ \t]+$/gm, "");
    var counts = countBody(body), st = ctx.stats, notes = [];
    notes.push("- User turns: " + userTurns + "; assistant turns: " + assistantTurns);
    notes = notes.concat(statNotes(st, counts, mode, rep));
    if (rep) {
      notes.push("- Google Search AI Mode cleanup: top chrome lines removed: " + rep.top_chrome_removed + "; bottom chrome lines removed: " + rep.bottom_chrome_removed + "; other chrome lines removed: " + (rep.chrome_lines_removed - rep.top_chrome_removed - rep.bottom_chrome_removed) + "; \"Use code with caution.\" lines removed: " + rep.caution_lines_removed);
      notes.push("- Code fences given a language tag from a bare label line: " + rep.code_fence_languages_added);
      if (rep.highlight_markers_removed) notes.push("- '[Highlight start]' / '[Highlight end]' markers removed: " + rep.highlight_markers_removed);
      notes.push("- Missing user-turn headers rebuilt: " + rep.user_headers_reconstructed + " (user headers already present: " + rep.user_headers_present + "; reply headings: " + rep.reply_headings + ")");
      rep.reconstructed_list.forEach(function (r) { notes.push("  - rebuilt: " + r); });
      if (rep.reply_headings_chrome_trimmed) notes.push("- Reply headings with page chrome inside them, trimmed: " + rep.reply_headings_chrome_trimmed);
      notes.push("- Empty-label links given a label: " + (st.empty_label_links_fixed + rep.empty_label_links_fixed) + " (from the link's aria-label, title or image alt: " + st.empty_label_links_fixed + " [" + detailOf(st.empty_label_link_sources) + "]; hostname fallback: " + rep.empty_label_links_fixed + ")");
    } else {
      notes.push("- Empty-label links given a label: " + st.empty_label_links_fixed + " (" + detailOf(st.empty_label_link_sources) + ")");
    }
    notes.push("- Images found in the page: " + st.images + " (inline data: " + st.images_data + ", blob: " + st.images_blob + ", no src: " + st.images_without_src + ")");
    notes.push("- Page chrome elements left out: " + st.chrome_elements_removed + "; buttons left out: " + st.buttons_skipped + "; hidden elements left out: " + st.hidden_skipped);
    notes.push("- SVG icons or drawings skipped (no label): " + st.svg_skipped + "; SVG drawings kept as a text label: " + st.svg_kept_as_label + "; iframes: " + st.iframes + "; canvases: " + st.canvases + "; videos: " + st.videos + "; audio: " + st.audios + "; shadow roots read: " + st.shadow_roots + "; math expressions: " + st.math);
    if (mode === "xae") notes.push("- XAE-Safe mode: " + counts.pipe_table_lines + " Markdown table lines remain in the body" + (counts.pipe_table_lines ? " (please check them)" : ""));
    notes.push("");
    notes.push("Warnings and exceptions:");
    var w = ctx.warnings.slice();
    ctx.notes.forEach(function (x) { w.push(x); });
    if (platform !== "generic") w.push("The " + (SELECTORS[platform]) + " selectors have been checked against saved test pages only so far; compare the turn counts above with the conversation on screen, and scroll to the top first so older turns are loaded");
    w.push("Long threads that unload off-screen turns (virtualized lists) can leave turns out; this export cannot see turns the page has removed");
    w.forEach(function (x) { notes.push("- " + x); });
    var res = await assemble({ body: body, mode: mode, url: scrubUrl(url), platform: platform, title: ex.title, time: timeInfo(opts.now, opts.timeZone),
      via: opts.via || "Chrome extension", method: ex.method, userTurns: userTurns, assistantTurns: assistantTurns,
      rawBytes: utf8Length(rawHtml), rawChars: rawHtml.length, notes: notes });
    res.platform = platform; res.title = ex.title; res.userTurns = userTurns; res.assistantTurns = assistantTurns; res.counts = counts; res.stats = st; res.warnings = ctx.warnings; res.report = rep;
    return res;
  }

  /* Clean an older Markdown export (for example from the earlier Google AI Mode console script).
     opts: { markdown, url, mode, title, via, now, timeZone, platform } */
  async function cleanMarkdownExport(opts) {
    opts = opts || {};
    var md = String(opts.markdown || "");
    var mode = opts.mode === "xae" ? "xae" : "archive";
    var platform = opts.platform || (/^# AI Mode Conversation:/m.test(md) || /^### AI Mode reply for /m.test(md) ? "aimode" : "generic");
    var ctx = { mode: mode };
    var beforeLines = md.split("\n");
    var before = countBody(md);
    var beforeStats = {
      lines: beforeLines.length,
      caution: beforeLines.filter(function (l) { return /^Use code with caution\.?$/.test(l.trim()); }).length,
      empty_links: (md.match(/\[\]\(/g) || []).length,
      you_headers: beforeLines.filter(function (l) { return /^## You (said|sent):/.test(l); }).length,
      replies: beforeLines.filter(function (l) { return /^### AI Mode reply for /.test(l); }).length,
      skip_links: (md.match(/\[Skip to /g) || []).length
    };
    var cleaned = platform === "aimode" ? cleanAIModeLines(md, ctx) : { body: md.replace(/\r\n?/g, "\n"), rep: null };
    var body = cleaned.body, rep = cleaned.rep;
    var title = opts.title || "";
    if (!title) { var m = /^# AI Mode Conversation:\s*(.*)$/m.exec(body); title = m ? m[1].trim() : "AI conversation"; }
    var counts = countBody(body), notes = [];
    notes.push("- Input: an earlier Markdown export, " + utf8Length(md) + " bytes, " + md.length + " characters, " + beforeLines.length + " lines");
    notes.push("- User turns: " + counts.user_turns + "; assistant turns: " + counts.assistant_turns);
    notes = notes.concat(statNotes(null, counts, mode, null));
    if (rep) {
      notes.push("- Top chrome lines removed before the conversation title: " + rep.top_chrome_removed);
      notes.push("- Bottom chrome lines removed: " + rep.bottom_chrome_removed);
      notes.push("- Other page chrome lines removed: " + (rep.chrome_lines_removed - rep.top_chrome_removed - rep.bottom_chrome_removed) + " (" + detailOf(rep.chrome_removed_detail) + ")");
      notes.push("- \"Use code with caution.\" lines removed: " + rep.caution_lines_removed);
      notes.push("- Code fences given a language tag from the bare label line above them: " + rep.code_fence_languages_added);
      notes.push("- '[Highlight start]' / '[Highlight end]' markers removed: " + rep.highlight_markers_removed);
      notes.push("- Empty-label links given a hostname label: " + rep.empty_label_links_fixed);
      notes.push("- Missing user-turn headers rebuilt: " + rep.user_headers_reconstructed + " (user headers already present: " + rep.user_headers_present + "; reply headings: " + rep.reply_headings + ")");
      rep.reconstructed_list.forEach(function (r) { notes.push("  - rebuilt: " + r); });
      notes.push("- Reply headings with page chrome inside them, trimmed: " + rep.reply_headings_chrome_trimmed);
      if (mode === "xae") notes.push("- Tables rewritten as lists: " + rep.tables_converted_to_lists);
    }
    notes.push("");
    notes.push("Warnings and exceptions:");
    notes.push("- This cleans a Markdown file that was already exported, so images, drawings and embeds that the earlier export dropped cannot be recovered here; capture the live page to keep them");
    if (rep && rep.reply_headings_chrome_trimmed) notes.push("- Page chrome glued into the middle of a reply heading was trimmed from that heading");
    var res = await assemble({ body: body, mode: mode, url: opts.url || "(earlier Markdown export; source URL not recorded in it)", platform: platform, title: title,
      time: timeInfo(opts.now, opts.timeZone), via: opts.via || "Markdown cleanup", method: "cleanMarkdownExport on an earlier Markdown export",
      userTurns: counts.user_turns, assistantTurns: counts.assistant_turns, rawBytes: utf8Length(md), rawChars: md.length, notes: notes, rawLabel: "input_markdown" });
    res.report = rep; res.counts = counts; res.before = before; res.beforeStats = beforeStats; res.platform = platform; res.title = title;
    return res;
  }

  /* Check an exported file: recompute the body digests. */
  async function verifyExport(md) {
    var s = String(md);
    var a = s.indexOf(BODY_BEGIN + "\n"), b = s.indexOf("\n" + BODY_END);
    if (a < 0 || b < 0) return { ok: false, detail: "body markers not found" };
    var body = s.slice(a + BODY_BEGIN.length + 1, b + 1);
    var h256 = /^# body_sha256: ([0-9a-f]{64})$/m.exec(s), h512 = /^# body_sha512: ([0-9a-f]{128})$/m.exec(s);
    var c256 = await digest("SHA-256", body), c512 = await digest("SHA-512", body);
    return { ok: !!h256 && !!h512 && h256[1] === c256 && h512[1] === c512, sha256: c256, sha512: c512, body: body };
  }

  return {
    VERSION: VERSION, BODY_BEGIN: BODY_BEGIN, BODY_END: BODY_END, SELECTORS: SELECTORS, PLATFORM_NAMES: PLATFORM_NAMES,
    detectPlatform: detectPlatform, exportDocument: exportDocument, cleanMarkdownExport: cleanMarkdownExport, verifyExport: verifyExport,
    slugify: slugify, defaultFilename: defaultFilename, cleanFilename: cleanFilename, timeInfo: timeInfo, countBody: countBody
  };
});

/* ---- console runner: asks for the export mode and a clean file name, then downloads the .md ---- */
(async function () {
  "use strict";
  var X = globalThis.XAEMarkdownExport;
  try {
    var modeAnswer = window.prompt("Export mode:\n  1 = Full Archive Markdown (tables kept; for archive, GitHub, other AIs)\n  2 = XAE-Safe Markdown (tables rewritten as lists, for X Article Editor)\n\nType 1 or 2:", "1");
    if (modeAnswer === null) { console.log("Markdown export cancelled."); return; }
    var mode = /^\s*2/.test(modeAnswer) || /xae/i.test(modeAnswer) ? "xae" : "archive";
    var r = await X.exportDocument({ document: document, url: location.href, mode: mode, via: "DevTools console script" });
    var suggested = mode === "xae" ? r.filename.replace(/\.md$/, "-xae.md") : r.filename;
    var name = window.prompt("Save as (.md):", suggested);
    if (name === null) { console.log("Markdown export cancelled; nothing downloaded."); return; }
    name = X.cleanFilename(name, suggested);
    var blob = new Blob([r.markdown], { type: "text/markdown;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 60000);
    var c = r.counts || {};
    console.log("Downloaded " + name + " (" + r.markdown.length + " characters). Platform: " + r.platform + ". User turns: " + r.userTurns + ", assistant turns: " + r.assistantTurns + ". Code blocks: " + c.code_blocks + ", tables: " + ((c.tables || 0) + (c.table_lists || 0)) + ", links: " + c.links + ", images: " + c.images + ". Body SHA-256: " + r.sha256);
    (r.warnings || []).forEach(function (w) { console.log("Note: " + w); });
    console.log("Open the end of the file to read the capture notes and audit trail.");
  } catch (e) {
    console.error("Markdown export failed: " + (e && e.message ? e.message : e));
  }
})();
