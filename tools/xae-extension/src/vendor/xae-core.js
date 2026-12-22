/* xae-core.js - X Article Editor (XAE) converter rules engine, version 1.0.0.
   Pure JavaScript, zero dependencies, no browser DOM needed: runs in any browser via
   <script src="./xae-core.js"></script> (sets globalThis.XAECore), in Node.js via require("./xae-core.js"),
   and inside a Chrome Manifest V3 extension (no eval, no new Function, no remote code).
   Same rules as xae_core.py in RichardKCollins/ImproveXandGrok tools/xae-converters.
   Rules: https://richardcollins.org/tools/xae/XAE_RULES.md   Manifest: https://richardcollins.org/tools/xae/manifest.tsv
   License: MIT. Richard Collins, The Internet Foundation. */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module === "object" && module && module.exports) module.exports = api;
  if (root) root.XAECore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
"use strict";
var VERSION = "1.0.0";
var ZWSP = "\u200b", LRM = "\u200e";

/* ------------------------------------------------------------ helpers */
function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function escAttr(s) { return esc(s).replace(/"/g, "&quot;"); }
function decodeEntities(s) { return unescapeHtml(s); }
function inlineText(h) {
  // Same as xae_core.inline_text: <br> becomes a newline, tags are removed, entities are decoded.
  var s = String(h).replace(/<br\s*\/?>/g, "\n");
  s = s.replace(/<[^>]+>/g, "");
  return unescapeHtml(s);
}
function oneLine(s) { return String(s).replace(/\r/g, "").replace(/\n/g, "\\n").replace(/\t/g, " "); }
function safeHref(h) {
  h = (h || "").trim();
  if (h.charAt(0) === "#" || h.charAt(0) === "/") return h;
  if (/^(https?:\/\/|mailto:)/i.test(h)) return h;
  return "";
}
function Log() { this.entries = []; }
Log.prototype.add = function (kind, loc, detail, action) { this.entries.push([kind, loc, String(detail), action]); };

/* --------------------------------------------------------------- math */
var GREEK = {alpha:"α",beta:"β",gamma:"γ",delta:"δ",epsilon:"ε",zeta:"ζ",eta:"η",theta:"θ",iota:"ι",kappa:"κ",lambda:"λ",mu:"μ",nu:"ν",xi:"ξ",pi:"π",rho:"ρ",sigma:"σ",tau:"τ",upsilon:"υ",phi:"φ",chi:"χ",psi:"ψ",omega:"ω",Gamma:"Γ",Delta:"Δ",Theta:"Θ",Lambda:"Λ",Xi:"Ξ",Pi:"Π",Sigma:"Σ",Phi:"Φ",Psi:"Ψ",Omega:"Ω"};
var SYMBOLS = {nabla:"∇",cdot:"·",times:"×",approx:"≈",simeq:"≃",sim:"∼",propto:"∝",le:"≤",leq:"≤",ge:"≥",geq:"≥",dots:"…",ldots:"…",partial:"∂",infty:"∞",pm:"±",langle:"⟨",rangle:"⟩",sum:"∑",neq:"≠",ne:"≠",to:"→",rightarrow:"→",leftarrow:"←",int:"∫",prod:"∏",in:"∈",equiv:"≡",ll:"≪",gg:"≫",perp:"⊥",prime:"′"};
function zipMap(a, b) { var m = {}; for (var i = 0; i < a.length; i++) m[a[i]] = b[i]; return m; }
var SUB = zipMap("0123456789+-=()aehijklmnoprstuvx".split(""), "₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓ".split(""));
var SUP = zipMap("0123456789+-=()in".split(""), "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁱⁿ".split(""));
SUP["−"] = "⁻";
function MathError(msg) { this.msg = msg; }

function script(arg, table, marker) {
  if (arg && arg.split("").every(function (c) { return c in table; })) return arg.split("").map(function (c) { return table[c]; }).join("");
  if (arg.length === 1 || (arg.charAt(0) === "(" && arg.charAt(arg.length - 1) === ")")) return marker + arg;
  return marker + "(" + arg + ")";
}
function tokens(src) {
  var out = [], i = 0;
  while (i < src.length) {
    var c = src[i];
    if (c === "\\") {
      var m = /^\\([A-Za-z]+)/.exec(src.slice(i));
      if (m) { out.push(["cmd", m[1]]); i += m[0].length; continue; }
      out.push(["chr", src[i + 1] === undefined ? "" : src[i + 1]]); i += 2; continue;
    }
    if (c === "_" || c === "^") out.push(["script", c]);
    else if (c === "{" || c === "}") out.push([c, c]);
    else out.push(["chr", c]);
    i += 1;
  }
  return out;
}
function outerParens(x) {
  if (!(x.charAt(0) === "(" && x.charAt(x.length - 1) === ")")) return false;
  var depth = 0;
  for (var n = 0; n < x.length; n++) {
    if (x[n] === "(") depth++;
    else if (x[n] === ")") { depth--; if (depth === 0 && n !== x.length - 1) return false; }
  }
  return depth === 0;
}
function Parser(toks, flat) { this.t = toks; this.i = 0; this.flat = !!flat; }
Parser.prototype.peek = function () { return this.i < this.t.length ? this.t[this.i] : null; };
Parser.prototype.take = function () { var t = this.peek(); this.i++; return t; };
Parser.prototype.group = function () {
  var tok = this.peek();
  if (tok === null) throw new MathError("missing argument");
  if (tok[0] === "{") {
    this.take();
    var s = this.seq("}");
    if (this.peek() === null || this.peek()[0] !== "}") throw new MathError("unbalanced");
    this.take();
    return s;
  }
  return this.atom();
};
Parser.prototype.atom = function () {
  var tok = this.take();
  if (tok === null) throw new MathError("unexpected end");
  var kind = tok[0], val = tok[1];
  if (kind === "cmd") {
    if (val === "frac" || val === "dfrac" || val === "tfrac") {
      var a = this.group().trim(), b = this.group().trim();
      if (this.flat) return b + a;
      if ((!/^[\w\u0080-\uffff\u0370-\u03ff\u2070-\u209f]+$/.test(a) || /[+\-−]/.test(a)) && !outerParens(a)) a = "(" + a + ")";
      if (!/^[\w\u0080-\uffff\u0370-\u209f]+$/.test(b) && !outerParens(b)) b = "(" + b + ")";
      return a + "/" + b;
    }
    if (val === "dot") return this.group().trim() + "˙";
    if (val === "left" || val === "right") { var nx = this.take(); if (nx === null) return ""; return nx[1] === "." ? "" : nx[1]; }
    if (["det","log","exp","sin","cos"].indexOf(val) >= 0) return val;
    if (["mathbf","mathrm","mathcal","mathit","boldsymbol","text","textrm"].indexOf(val) >= 0) { var g = this.group(); return (val === "text" || val === "textrm") ? g : g.trim(); }
    if (val in GREEK) return GREEK[val];
    if (val in SYMBOLS) return SYMBOLS[val];
    if (["quad","qquad",",",";",":"," "].indexOf(val) >= 0) return " ";
    if (val === "!") return "";
    throw new MathError("unknown command");
  }
  if (kind === "{") {
    var s2 = this.seq("}");
    if (this.peek() === null || this.peek()[0] !== "}") throw new MathError("unbalanced");
    this.take();
    return s2;
  }
  if (kind === "}") throw new MathError("stray }");
  if (kind === "script") throw new MathError("stray script");
  return val;
};
Parser.prototype.seq = function (stop) {
  if (this.flat) {
    var fp = [];
    while (this.peek() !== null && !(stop && this.peek()[0] === stop)) {
      var ft = this.peek();
      if (ft[0] === "script") {
        var subs = [], sups = [];
        while (this.peek() !== null && this.peek()[0] === "script") {
          var k = this.take()[1], arg = this.group();
          (k === "_" ? subs : sups).push(arg);
        }
        fp = fp.concat(subs, sups);
        continue;
      }
      fp.push(this.atom());
    }
    return fp.join("");
  }
  var parts = [];
  while (this.peek() !== null && !(stop && this.peek()[0] === stop)) {
    var tok = this.peek();
    if (tok[0] === "script") {
      this.take();
      var a = this.group().trim();
      if (!parts.length) parts.push(["", false]);
      parts[parts.length - 1][0] += tok[1] === "_" ? script(a, SUB, "_") : script(a, SUP, "^");
      continue;
    }
    var spaced = tok[0] === "cmd" && (tok[1] in SYMBOLS) && tok[1] !== "dots" && tok[1] !== "ldots";
    var s = this.atom();
    if (tok[0] === "cmd" && tok[1] === "partial") spaced = false;
    if (spaced) { parts.push([s, true]); parts.push(["", true]); continue; }
    if (parts.length && parts[parts.length - 1][0] === "" && parts[parts.length - 1][1] && s !== "") { parts[parts.length - 1] = [s, true]; continue; }
    parts.push([s, false]);
  }
  var text = "", prev = false;
  for (var n = 0; n < parts.length; n++) {
    var p = parts[n][0], sp = parts[n][1];
    if (p === "") { prev = prev || sp; continue; }
    if (text && (sp || prev) && text.charAt(text.length - 1) !== " ") text += " ";
    text += p; prev = false;
  }
  return text;
};
function latexToUnicode(src) {
  var p = new Parser(tokens(src), false);
  var s = p.seq();
  if (p.peek() !== null) throw new MathError("trailing");
  s = s.replace(/\s+/g, " ").trim();
  s = s.replace(/\s+([,;.])/g, "$1").replace(/\s+_/g, "_").replace(/([∑∏∫])\s+/g, "$1");
  s = s.replace(/-/g, "−");
  s = s.replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹])([A-Za-z])/g, "$1 $2");
  s = s.replace(/⟨\s+/g, "⟨").replace(/\s+⟩/g, "⟩").replace(/\(\s+/g, "(").replace(/\s+\)/g, ")");
  return s.trim();
}
function latexToFlat(src) {
  var p = new Parser(tokens(src), true);
  var s = p.seq();
  if (p.peek() !== null) throw new MathError("trailing");
  return s;
}
function flatSkeleton(s) {
  s = s.split(ZWSP).join("").replace(/−/g, "-");
  var from = "₀₁₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹", to = "01234567890123456789";
  s = s.replace(/[₀-₉⁰¹²³⁴-⁹]/g, function (c) { var i = from.indexOf(c); return i >= 0 ? to[i] : c; });
  s = s.replace(/⋅/g, "·");
  return s.replace(/[\s_^{}\[\]|\/]/g, "");
}
function isCurrency(inner, after) { return /^\d/.test(inner) && inner.indexOf("\\") < 0 && /^\d/.test(after); }
function latexSafe(src, log, loc) {
  src = src.trim();
  try { return latexToUnicode(src); } catch (e) {
    var plain = src.replace(/\\(?:left|right)/g, "");
    plain = plain.replace(/\\(?:text|mathrm|mathbf|mathit|mathcal|boldsymbol)\{([^{}]*)\}/g, "$1");
    [GREEK, SYMBOLS].forEach(function (tbl) {
      Object.keys(tbl).forEach(function (name) { plain = plain.replace(new RegExp("\\\\" + name + "(?![A-Za-z])", "g"), function () { return tbl[name]; }); });
    });
    plain = plain.replace(/\\(?:quad|qquad|,|;|:|!)/g, " ").replace(/[{}]/g, "").replace(/\s+/g, " ").trim();
    if (log) log.add("math_complex", loc, src.slice(0, 200), "kept as plain text with known symbols replaced; check by hand");
    return plain;
  }
}
function dedupeGeminiMath(text, log, loc) {
  var out = [], i = 0;
  function lastOut() { return out.length ? out[out.length - 1] : ""; }
  while (true) {
    var j = text.indexOf("$", i);
    if (j < 0) { out.push(text.slice(i)); break; }
    if (text.substr(j, 2) === "$$") {
      var k2 = text.indexOf("$$", j + 2);
      if (k2 < 0) { out.push(text.slice(i)); break; }
      var in2 = text.slice(j + 2, k2), u2 = latexSafe(in2, log, loc);
      out.push(text.slice(i, j) + u2);
      log.add("math_display", loc, in2.slice(0, 200), "converted $$...$$ to Unicode: " + u2.slice(0, 120));
      i = k2 + 2; continue;
    }
    var k = text.indexOf("$", j + 1);
    if (k < 0) { out.push(text.slice(i)); break; }
    var inner = text.slice(j + 1, k), after = text.slice(k + 1);
    if (inner.indexOf("\n") >= 0 || !inner.trim()) { out.push(text.slice(i, j + 1)); i = j + 1; continue; }
    var uni = latexSafe(inner, log, loc), target;
    try { target = flatSkeleton(latexToFlat(inner)); } catch (e) { target = flatSkeleton(inner); }
    var pos = k + 1, got = "", end = null;
    while (pos < text.length && got.length < target.length) {
      var ch = text[pos];
      if (ch === " " || ch === "\n" || ch === ZWSP) { pos++; continue; }
      got += flatSkeleton(ch); pos++;
    }
    if (got === target && target) { while (pos < text.length && text[pos] === ZWSP) pos++; end = pos; }
    else if (target === "") end = k + 1;
    if (end === null && isCurrency(inner, after.replace(/^\s+/, ""))) { out.push(text.slice(i, j + 1)); i = j + 1; continue; }
    if (end === null) { log.add("math_converted", loc, "$" + inner + "$", "converted to Unicode '" + uni + "'; no rendered duplicate followed"); end = k + 1; }
    else { var dup = text.slice(k + 1, end); log.add("math_doubled_cleaned", loc, "$" + inner + "$" + dup.replace(/\n/g, " ").slice(0, 80), "kept one Unicode copy: " + uni); }
    out.push(text.slice(i, j));
    var prev = lastOut(), lead = "";
    if (prev && !/\s$/.test(prev) && "([{\"'“‘—-".indexOf(prev.charAt(prev.length - 1)) < 0) lead = " ";
    var trail = "";
    if (end < text.length && (/[A-Za-z0-9]/.test(text[end]) || (text[end] >= "Ͱ" && text[end] <= "Ͽ"))) trail = " ";
    out.push(lead + uni + trail);
    i = end;
  }
  return out.join("");
}
var LATEX_DELIM = /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|(?<![\\$\w])\$(?!\s)([^$\n]+?)(?<!\s)\$(?!\d)/g;
function convertLatexDelimiters(text, log, loc) {
  return text.replace(LATEX_DELIM, function (all, a, b, c, d) {
    var inner = [a, b, c, d].filter(function (x) { return x !== undefined; })[0];
    if (d !== undefined && inner.indexOf("\\") < 0 && !/[_^=<>+*\/]/.test(inner) && inner.split(/\s+/).length > 3) return all;
    var uni = latexSafe(inner, log, loc);
    log.add("math_latex_converted", loc, all.replace(/\n/g, " ").slice(0, 200), "converted to Unicode: " + uni.slice(0, 120));
    return uni;
  });
}
var SUPD = zipMap("0123456789-".split(""), "⁰¹²³⁴⁵⁶⁷⁸⁹⁻".split(""));
function fixFlatMath(s) {
  s = s.split(ZWSP).join("\u0001");
  s = s.replace(/\b1 0(− ?| )(\d+)\b/g, function (m, g, d) { return "10" + (g.indexOf("−") >= 0 ? "⁻" : "") + d.split("").map(function (c) { return SUPD[c]; }).join(""); });
  s = s.replace(/\b(m|s|yr|cm)(− ?)(\d)\b/g, function (m, u, g, d) { return u + "⁻" + SUPD[d]; });
  s = s.replace(/\b(m|s|yr|cm) (\d)\b/g, function (m, u, d) { return u + SUPD[d]; });
  s = s.replace(/\bH 0\u0001/g, "H₀");
  s = s.split("ρΛ\u0001").join("ρ_Λ").split("aΛ\u0001").join("a_Λ").split("z˙").join("ż");
  s = s.split("3 1\u0001").join("(1/3)");
  s = s.replace(/\(1\/3\)(?=\S)/g, "(1/3) ");
  s = s.replace(/\b([A-Za-zα-ωΑ-Ω]) (\d)\b(?!\d)/g, function (m, a, d) { return a + SUPD[d]; });
  s = s.replace(/(\d)– (\d)/g, "$1–$2");
  s = s.split("\u0001").join("");
  s = s.split("∇⋅").join("∇·").split("⋅").join("·").split("∇·").join("∇ · ");
  s = s.replace(/−\s+(?=\d)/g, "−");
  s = s.replace(/(?<=[\w\u0370-\u03ff\u2080-\u209f\u2070-\u207e²³¹])\+(?=[\w\u0370-\u03ff])/g, " + ");
  s = s.replace(/\s*=\s*/g, " = ").replace(/\s*∝\s*/g, " ∝ ").replace(/ {2,}/g, " ");
  return s;
}

/* ---------------------------------------------------- Markdown inline */
function markdownInline(text, log, loc) {
  var saved = [];
  var t = text.replace(/\x60([^\x60\n]+)\x60/g, function (m, c) { saved.push(c); return "\u0000" + (saved.length - 1) + "\u0000"; });
  t = esc(t);
  t = t.replace(/(!?)\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;[^"]*&quot;|\s+"[^"]*")?\)/g, function (m, bang, label, href) {
    href = decodeEntities(href);
    if (bang) {
      log.add("image_omitted", loc, (href + " " + label).trim().slice(0, 200), "image cannot travel on clipboard paste; upload it in X Article Editor by hand");
      return esc("[Image" + (label ? ": " + label : "") + ". Not included; upload by hand.]");
    }
    var h = safeHref(href);
    if (!h) return label;
    return '<a href="' + escAttr(h) + '">' + label + "</a>";
  });
  t = t.replace(/\*\*\*(?=\S)(.+?)(?<=\S)\*\*\*/g, "<strong><em>$1</em></strong>");
  t = t.replace(/\*\*(?=\S)(.+?)(?<=\S)\*\*/g, "<strong>$1</strong>");
  t = t.replace(/__(?=\S)(.+?)(?<=\S)__/g, "<strong>$1</strong>");
  t = t.replace(/(?<![\w*])\*(?=[^\s*])(.+?)(?<=[^\s*])\*(?![\w*])/g, "<em>$1</em>");
  t = t.replace(/~~(.+?)~~/g, "$1");
  t = t.replace(/\u0000(\d+)\u0000/g, function (m, n) { return "<code>" + esc(saved[+n]) + "</code>"; });
  return t;
}

/* ------------------------------------------------------------- tables */
function splitMdRow(row) {
  row = row.trim();
  if (row.charAt(0) === "|") row = row.slice(1);
  if (row.slice(-1) === "|" && row.slice(-2) !== "\\|") row = row.slice(0, -1);
  return row.split(/(?<!\\)\|/).map(function (c) { return c.trim().split("\\|").join("|"); });
}
function isMdSeparator(line) {
  var t = line.trim();
  return !!t && t.indexOf("|") >= 0 && /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?$/.test(t);
}
function tableToList(rows, log, loc, header) {
  rows = rows.filter(function (r) { return r.some(function (c) { return inlineText(c).trim(); }); });
  if (!rows.length) return [];
  var heads = [], data = rows;
  if (header && rows.length >= 2) { heads = rows[0].map(function (c) { return inlineText(c).trim(); }); data = rows.slice(1); }
  var blocks = [];
  data.forEach(function (r) {
    var parts = [];
    r.forEach(function (c, n) {
      var label = n < heads.length && heads[n] ? heads[n] : "";
      var cell = c.trim();
      if (!inlineText(cell).trim()) return;
      parts.push(label ? "<strong>" + esc(label) + ":</strong> " + cell : cell);
    });
    if (parts.length) blocks.push({kind: "li", html: parts.join("; "), level: 0});
  });
  var cols = Math.max.apply(null, rows.map(function (r) { return r.length; }));
  log.add("table_converted", loc, rows.length + " rows x " + cols + " columns", "X Article Editor does not keep tables; written as " + blocks.length + " labeled bullet(s)");
  return blocks;
}

/* ---------------------------------------------------- Markdown blocks */
var FENCE = "\x60\x60\x60";
function indentWidth(s) { return s.split("\t").join("    ").length; }
function parseMarkdownBlocks(text, log, prefix) {
  var lines = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
  var blocks = [], para = [], n = 0, total = lines.length;
  function loc() { return ((prefix || "") + " line " + (n + 1)).trim(); }
  function flush() {
    if (para.length) {
      var joined = para.map(function (x) { return x.trim(); }).filter(Boolean).join(" ");
      if (joined) blocks.push({kind: "p", html: markdownInline(joined, log, loc()), level: 0});
      para = [];
    }
  }
  while (n < total) {
    var line = lines[n], t = line.trim(), m;
    if (t.indexOf(FENCE) === 0 || t.indexOf("~~~") === 0) {
      flush();
      var fence = t.indexOf(FENCE) === 0 ? FENCE : "~~~";
      var lang = t.slice(3).trim(), code = [];
      n++;
      while (n < total && lines[n].trim().indexOf(fence) !== 0) { code.push(lines[n]); n++; }
      n++;
      blocks.push({kind: "code", html: esc(code.join("\n")), level: 0});
      log.add("code_block", loc(), (lang || "plain") + ", " + code.length + " line(s)", "written as a <blockquote><pre> block; XAE paste support for code blocks is not yet verified");
      continue;
    }
    var sep = n + 1;
    while (sep < total && !lines[sep].trim()) sep++;
    if (t.charAt(0) === "|" && sep < total && isMdSeparator(lines[sep])) {
      flush();
      var rows = [splitMdRow(line)];
      n = sep + 1;
      while (n < total) {
        if (lines[n].trim().charAt(0) === "|" && lines[n].trim()) { rows.push(splitMdRow(lines[n])); n++; continue; }
        if (!lines[n].trim()) {
          var k = n;
          while (k < total && !lines[k].trim()) k++;
          if (k < total && lines[k].trim().charAt(0) === "|" && !isMdSeparator(lines[k])) { n = k; continue; }
        }
        break;
      }
      var here = loc();
      blocks = blocks.concat(tableToList(rows.map(function (r) { return r.map(function (c) { return markdownInline(c, log, here); }); }), log, here, true));
      continue;
    }
    if (!t) { flush(); n++; continue; }
    m = /^(#{1,6})\s+(.*?)\s*#*\s*$/.exec(t);
    if (m) {
      flush();
      var level = m[1].length;
      if (level >= 4) log.add("heading_level_reduced", loc(), t.slice(0, 120), "heading level " + level + " written as <h3> (XAE body supports two heading levels)");
      blocks.push({kind: level <= 2 ? "h2" : "h3", html: markdownInline(m[2], log, loc()), level: 0});
      n++; continue;
    }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) { flush(); log.add("horizontal_rule_removed", loc(), t, "horizontal rule dropped"); n++; continue; }
    m = /^\s*>\s?(.*)$/.exec(line);
    if (m) {
      flush();
      var q = [m[1]];
      n++;
      while (n < total && /^\s*>\s?(.*)$/.test(lines[n])) { q.push(/^\s*>\s?(.*)$/.exec(lines[n])[1]); n++; }
      parseMarkdownBlocks(q.join("\n"), log, prefix).forEach(function (b) {
        blocks.push((b.kind === "li" || b.kind === "oli") ? b : {kind: "quote", html: b.html, level: 0});
      });
      continue;
    }
    var mu = /^(\s*)[-*+•]\s+(.*)$/.exec(line), mo = /^(\s*)(\d+)[.)]\s+(.*)$/.exec(line);
    if (mu || mo) {
      flush();
      m = mu || mo;
      var ind = indentWidth(m[1]), lv = ind === 0 ? 0 : (ind < 4 ? 1 : Math.floor(ind / 4));
      var content = mu ? m[2] : m[3];
      content = content.replace(/^\[( |x|X)\]\s*/, function (mm, c) { return c.toLowerCase() === "x" ? "☑ " : "☐ "; });
      if (lv > 0 && !mu) content = m[2] + ". " + content;
      blocks.push({kind: mu ? "li" : "oli", html: markdownInline(content, log, loc()), level: lv});
      n++; continue;
    }
    if (!para.length && blocks.length && (blocks[blocks.length - 1].kind === "li" || blocks[blocks.length - 1].kind === "oli") && /^(  |\t)/.test(line)) {
      blocks[blocks.length - 1].html += " " + markdownInline(t, log, loc());
      n++; continue;
    }
    para.push(line); n++;
  }
  flush();
  return blocks;
}

/* -------------------------------------------------------- HTML blocks */
var BLOCK_TAGS = "p div h1 h2 h3 h4 h5 h6 ul ol li blockquote pre table thead tbody tfoot tr td th hr section article main figure figcaption dl dt dd header footer nav aside".split(" ");
var SKIP_TAGS = "script style noscript svg button textarea select template iframe canvas head form input".split(" ");
var INLINE_MAP = {strong: "strong", b: "strong", em: "em", i: "em", code: "code", a: "a"};
function tagOf(n) { return n.nodeType === 1 ? n.tagName.toLowerCase() : ""; }
function classes(n) { return (n.getAttribute && n.getAttribute("class") || "").split(/\s+/).filter(Boolean); }
function isMath(n) {
  if (n.nodeType !== 1) return false;
  var c = classes(n), t = tagOf(n);
  return t === "math" || c.indexOf("katex") >= 0 || c.indexOf("MathJax") >= 0 || t.indexOf("mjx-") === 0 || c.indexOf("katex-display") >= 0;
}
function mathSource(n) {
  if (n.nodeType !== 1) return null;
  if (tagOf(n) === "annotation" && (n.getAttribute("encoding") || "").indexOf("tex") >= 0) return n.textContent;
  for (var c = n.firstChild; c; c = c.nextSibling) { var r = mathSource(c); if (r !== null) return r; }
  return null;
}
function mathVisible(n) {
  if (n.nodeType === 3) return n.nodeValue;
  if (n.nodeType !== 1) return "";
  var t = tagOf(n);
  if (t === "math" || t === "annotation" || t.indexOf("mjx-assistive") === 0) return "";
  var s = "";
  for (var c = n.firstChild; c; c = c.nextSibling) s += mathVisible(c);
  return s;
}
function inlineOf(node, log, loc) {
  var parts = [];
  function walk(n, ctx) {
    if (n.nodeType === 3) { parts.push(esc(n.nodeValue)); return; }
    if (n.nodeType !== 1) return;
    var tag = tagOf(n);
    if (SKIP_TAGS.indexOf(tag) >= 0) return;
    var kids = function (c2) { for (var c = n.firstChild; c; c = c.nextSibling) walk(c, c2); };
    if (isMath(n) && tag !== "annotation") {
      var src = mathSource(n);
      if (src !== null) {
        var uni = latexSafe(src, log, loc);
        log.add("math_doubled_cleaned", loc, src.trim().slice(0, 200), "HTML math (visual + MathML copy) replaced by one Unicode copy: " + uni.slice(0, 120));
        parts.push(esc(uni));
      } else {
        var vis = mathVisible(n).trim();
        log.add("math_doubled_cleaned", loc, vis.slice(0, 200), "HTML math without LaTeX source; kept visible text once");
        parts.push(esc(vis));
      }
      return;
    }
    if (tag === "br") { parts.push("<br>"); return; }
    if (tag === "img") {
      var alt = n.getAttribute("alt") || "";
      log.add("image_omitted", loc, ((n.getAttribute("src") || "") + " " + alt).trim().slice(0, 200), "inline image cannot travel on clipboard paste; upload it in X Article Editor by hand");
      parts.push(esc("[Image" + (alt ? ": " + alt : "") + ". Not included; upload by hand.]"));
      return;
    }
    if (tag === "sup") {
      var st = n.textContent;
      if (st.trim() === "?") { log.add("citation_marker_removed", loc, "<sup>?</sup>", "broken citation marker removed"); return; }
      parts.push(esc(st.split("").map(function (c) { return c in SUP ? SUP[c] : c; }).join("")));
      return;
    }
    if (tag === "sub") { parts.push(esc(n.textContent.split("").map(function (c) { return c in SUB ? SUB[c] : c; }).join(""))); return; }
    var mapped = INLINE_MAP[tag];
    if (mapped === "a") {
      var href = safeHref(n.getAttribute("href") || "");
      if (href && !ctx.a) { parts.push('<a href="' + escAttr(href) + '">'); kids(Object.assign({}, ctx, {a: 1})); parts.push("</a>"); }
      else {
        if (n.getAttribute("href") && !href) log.add("link_dropped", loc, n.getAttribute("href").slice(0, 200), "unsafe or unsupported link target removed; link text kept");
        kids(ctx);
      }
      return;
    }
    if (mapped && !ctx[mapped]) { parts.push("<" + mapped + ">"); var c3 = Object.assign({}, ctx); c3[mapped] = 1; kids(c3); parts.push("</" + mapped + ">"); return; }
    kids(ctx);
  }
  walk(node, {});
  var s = parts.join("").replace(/[ \t\r\n\f]+/g, " ").replace(/<(strong|em|a|code)>\s*<\/\1>/g, "");
  return s.trim();
}
function hasBlockChild(n) {
  for (var c = n.firstChild; c; c = c.nextSibling) if (c.nodeType === 1 && (BLOCK_TAGS.indexOf(tagOf(c)) >= 0 || hasBlockChild(c))) return true;
  return false;
}
function findAll(n, tag) {
  var out = [];
  for (var c = n.firstChild; c; c = c.nextSibling) {
    if (c.nodeType !== 1) continue;
    if (tagOf(c) === tag) out.push(c);
    out = out.concat(findAll(c, tag));
  }
  return out;
}
function HtmlWalker(log, prefix, skipPred) { this.log = log; this.prefix = prefix || ""; this.blocks = []; this.skip = skipPred; this.counter = 0; }
HtmlWalker.prototype.loc = function () { return (this.prefix + " element " + this.counter).trim(); };
HtmlWalker.prototype.children = function (node, listLevel, quote) {
  var self = this, inline = [];
  function flush() {
    if (inline.length) {
      var frag = inline.join("").replace(/[ \t\r\n\f]+/g, " ").trim();
      if (inlineText(frag).trim() || frag.indexOf("<img") >= 0) self.blocks.push({kind: quote ? "quote" : "p", html: frag, level: 0});
      inline = [];
    }
  }
  for (var c = node.firstChild; c; c = c.nextSibling) {
    if (c.nodeType === 3) { inline.push(esc(c.nodeValue)); continue; }
    if (c.nodeType !== 1) continue;
    var tag = tagOf(c);
    if (SKIP_TAGS.indexOf(tag) >= 0) continue;
    if (this.skip && this.skip(c)) {
      var cl = classes(c);
      this.log.add("chrome_removed", this.loc(), tag + (cl.length ? "." + cl.sort().join(".") : "") + ": " + c.textContent.trim().slice(0, 80), "page navigation / interface element removed");
      continue;
    }
    var isBlock = BLOCK_TAGS.indexOf(tag) >= 0 || (tag === "span" && hasBlockChild(c));
    if (!isBlock) {
      inline.push(inlineOf(c, this.log, this.loc()));
      continue;
    }
    flush();
    this.block(c, listLevel, quote);
  }
  flush();
};
HtmlWalker.prototype.block = function (c, listLevel, quote) {
  this.counter++;
  var tag = tagOf(c), loc = this.loc(), log = this.log;
  if (/^h[1-6]$/.test(tag)) {
    var level = +tag[1];
    if (level >= 4) log.add("heading_level_reduced", loc, c.textContent.trim().slice(0, 120), "<" + tag + "> written as <h3>");
    this.blocks.push({kind: level <= 2 ? "h2" : "h3", html: inlineOf(c, log, loc), level: 0});
    return;
  }
  if (tag === "ul" || tag === "ol") { this.list(c, listLevel, tag === "ol"); return; }
  if (tag === "table") { this.table(c, loc); return; }
  if (tag === "pre") {
    var code = c.textContent.replace(/^\n+|\n+$/g, "");
    this.blocks.push({kind: "code", html: esc(code), level: 0});
    log.add("code_block", loc, (code.split("\n").length) + " line(s)", "written as a <blockquote><pre> block; XAE paste support for code blocks is not yet verified");
    return;
  }
  if (tag === "blockquote") { this.children(c, listLevel, true); return; }
  if (tag === "hr") { log.add("horizontal_rule_removed", loc, "<hr>", "horizontal rule dropped"); return; }
  if (tag === "figure") {
    var imgs = findAll(c, "img");
    var cap = findAll(c, "figcaption").map(function (f) { return f.textContent.trim(); }).join(" ").trim();
    if (imgs.length) {
      log.add("image_omitted", loc, (cap || imgs[0].getAttribute("src") || "").slice(0, 200), "image cannot travel on clipboard paste; note left in text, upload it in X Article Editor by hand");
      this.blocks.push({kind: "note", html: esc("[Image" + (cap ? ": " + cap : "") + ". Not included; upload by hand.]"), level: 0});
    } else this.children(c, listLevel, quote);
    return;
  }
  if (tag === "p" || tag === "figcaption" || tag === "dt" || tag === "dd") {
    if (hasBlockChild(c)) { this.children(c, listLevel, quote); return; }
    var frag = inlineOf(c, log, loc);
    if (inlineText(frag).trim()) this.blocks.push({kind: quote ? "quote" : (tag === "dd" ? "li" : "p"), html: frag, level: 0});
    return;
  }
  if (tag === "li") { this.listItem(c, listLevel, false, 0); return; }
  this.children(c, listLevel, quote);
};
HtmlWalker.prototype.list = function (node, level, ordered) {
  var num = parseInt(node.getAttribute("start") || "1", 10) - 1 || 0;
  for (var c = node.firstChild; c; c = c.nextSibling) {
    if (c.nodeType !== 1) continue;
    if (tagOf(c) !== "li") { if (tagOf(c) === "ul" || tagOf(c) === "ol") this.list(c, level + 1, tagOf(c) === "ol"); continue; }
    num++;
    this.listItem(c, level, ordered, num);
  }
};
HtmlWalker.prototype.listItem = function (li, level, ordered, num) {
  this.counter++;
  var loc = this.loc(), log = this.log, inline = [], nested = [], subs = [];
  for (var c = li.firstChild; c; c = c.nextSibling) {
    if (c.nodeType === 3) { inline.push(esc(c.nodeValue)); continue; }
    if (c.nodeType !== 1) continue;
    var tag = tagOf(c);
    if (tag === "ul" || tag === "ol") nested.push(c);
    else if (BLOCK_TAGS.indexOf(tag) >= 0 && tag !== "p") subs.push(c);
    else if (tag === "p") {
      if (inline.length && inlineText(inline.join("")).trim()) inline.push(" ");
      inline.push(hasBlockChild(c) ? esc(c.textContent) : inlineOf(c, log, loc));
    } else if (SKIP_TAGS.indexOf(tag) >= 0) continue;
    else { inline.push(inlineOf(c, log, loc)); }
  }
  var frag = inline.join("").replace(/[ \t\r\n\f]+/g, " ").trim();
  if (ordered && level > 0) frag = num + ". " + frag;
  if (inlineText(frag).trim()) this.blocks.push({kind: ordered && level === 0 ? "oli" : "li", html: frag, level: level});
  var self = this;
  subs.forEach(function (sb) { self.block(sb, level, false); });
  nested.forEach(function (nl) { self.list(nl, level + 1, tagOf(nl) === "ol"); });
};
HtmlWalker.prototype.table = function (node, loc) {
  var rows = [];
  findAll(node, "tr").forEach(function (tr) {
    var cells = [];
    for (var c = tr.firstChild; c; c = c.nextSibling) {
      if (c.nodeType !== 1 || (tagOf(c) !== "td" && tagOf(c) !== "th")) continue;
      cells.push(inlineOf(c, this.log, loc));
    }
    if (cells.length) rows.push(cells);
  }, this);
  this.blocks = this.blocks.concat(tableToList(rows, this.log, loc, true));
};
function blocksOf(root, log, prefix, skip) { var w = new HtmlWalker(log, prefix, skip); w.children(root, 0, false); return w.blocks; }
function looksLikeHtml(src) { return /<(html|body|div|p|article|main|span|h[1-6]|ul|ol|table|section)\b[^>]*>/i.test(src); }
function inlineToMarked(fragment) {
  var s = fragment.replace(/<br\s*\/?>/g, " ");
  s = s.replace(/<a href="([^"]*)">([\s\S]*?)<\/a>/g, function (m, u, t) { return "[" + t + "](" + decodeEntities(u) + ")"; });
  s = s.split("<strong>").join("**").split("</strong>").join("**").split("<em>").join("*").split("</em>").join("*");
  s = s.split("<code>").join(FENCE.charAt(0)).split("</code>").join(FENCE.charAt(0));
  s = s.replace(/<[^>]+>/g, "");
  return oneLine(decodeEntities(s)).trim();
}


/* Pure-JS port of the subset of Python 3.13 html.parser.HTMLParser (convert_charrefs=True)
   and html.unescape used by xae_core.parse_html_tree, so the tree matches the Python toolkit. */
var HTML5_ENTITIES = {"Aacute":"\u00c1","aacute":"\u00e1","Aacute;":"\u00c1","aacute;":"\u00e1","Abreve;":"\u0102","abreve;":"\u0103","ac;":"\u223e","acd;":"\u223f","acE;":"\u223e\u0333","Acirc":"\u00c2","acirc":"\u00e2","Acirc;":"\u00c2","acirc;":"\u00e2","acute":"\u00b4","acute;":"\u00b4","Acy;":"\u0410","acy;":"\u0430","AElig":"\u00c6","aelig":"\u00e6","AElig;":"\u00c6","aelig;":"\u00e6","af;":"\u2061","Afr;":"\ud835\udd04","afr;":"\ud835\udd1e","Agrave":"\u00c0","agrave":"\u00e0","Agrave;":"\u00c0","agrave;":"\u00e0","alefsym;":"\u2135","aleph;":"\u2135","Alpha;":"\u0391","alpha;":"\u03b1","Amacr;":"\u0100","amacr;":"\u0101","amalg;":"\u2a3f","AMP":"&","amp":"&","AMP;":"&","amp;":"&","And;":"\u2a53","and;":"\u2227","andand;":"\u2a55","andd;":"\u2a5c","andslope;":"\u2a58","andv;":"\u2a5a","ang;":"\u2220","ange;":"\u29a4","angle;":"\u2220","angmsd;":"\u2221","angmsdaa;":"\u29a8","angmsdab;":"\u29a9","angmsdac;":"\u29aa","angmsdad;":"\u29ab","angmsdae;":"\u29ac","angmsdaf;":"\u29ad","angmsdag;":"\u29ae","angmsdah;":"\u29af","angrt;":"\u221f","angrtvb;":"\u22be","angrtvbd;":"\u299d","angsph;":"\u2222","angst;":"\u00c5","angzarr;":"\u237c","Aogon;":"\u0104","aogon;":"\u0105","Aopf;":"\ud835\udd38","aopf;":"\ud835\udd52","ap;":"\u2248","apacir;":"\u2a6f","apE;":"\u2a70","ape;":"\u224a","apid;":"\u224b","apos;":"'","ApplyFunction;":"\u2061","approx;":"\u2248","approxeq;":"\u224a","Aring":"\u00c5","aring":"\u00e5","Aring;":"\u00c5","aring;":"\u00e5","Ascr;":"\ud835\udc9c","ascr;":"\ud835\udcb6","Assign;":"\u2254","ast;":"*","asymp;":"\u2248","asympeq;":"\u224d","Atilde":"\u00c3","atilde":"\u00e3","Atilde;":"\u00c3","atilde;":"\u00e3","Auml":"\u00c4","auml":"\u00e4","Auml;":"\u00c4","auml;":"\u00e4","awconint;":"\u2233","awint;":"\u2a11","backcong;":"\u224c","backepsilon;":"\u03f6","backprime;":"\u2035","backsim;":"\u223d","backsimeq;":"\u22cd","Backslash;":"\u2216","Barv;":"\u2ae7","barvee;":"\u22bd","Barwed;":"\u2306","barwed;":"\u2305","barwedge;":"\u2305","bbrk;":"\u23b5","bbrktbrk;":"\u23b6","bcong;":"\u224c","Bcy;":"\u0411","bcy;":"\u0431","bdquo;":"\u201e","becaus;":"\u2235","Because;":"\u2235","because;":"\u2235","bemptyv;":"\u29b0","bepsi;":"\u03f6","bernou;":"\u212c","Bernoullis;":"\u212c","Beta;":"\u0392","beta;":"\u03b2","beth;":"\u2136","between;":"\u226c","Bfr;":"\ud835\udd05","bfr;":"\ud835\udd1f","bigcap;":"\u22c2","bigcirc;":"\u25ef","bigcup;":"\u22c3","bigodot;":"\u2a00","bigoplus;":"\u2a01","bigotimes;":"\u2a02","bigsqcup;":"\u2a06","bigstar;":"\u2605","bigtriangledown;":"\u25bd","bigtriangleup;":"\u25b3","biguplus;":"\u2a04","bigvee;":"\u22c1","bigwedge;":"\u22c0","bkarow;":"\u290d","blacklozenge;":"\u29eb","blacksquare;":"\u25aa","blacktriangle;":"\u25b4","blacktriangledown;":"\u25be","blacktriangleleft;":"\u25c2","blacktriangleright;":"\u25b8","blank;":"\u2423","blk12;":"\u2592","blk14;":"\u2591","blk34;":"\u2593","block;":"\u2588","bne;":"=\u20e5","bnequiv;":"\u2261\u20e5","bNot;":"\u2aed","bnot;":"\u2310","Bopf;":"\ud835\udd39","bopf;":"\ud835\udd53","bot;":"\u22a5","bottom;":"\u22a5","bowtie;":"\u22c8","boxbox;":"\u29c9","boxDL;":"\u2557","boxDl;":"\u2556","boxdL;":"\u2555","boxdl;":"\u2510","boxDR;":"\u2554","boxDr;":"\u2553","boxdR;":"\u2552","boxdr;":"\u250c","boxH;":"\u2550","boxh;":"\u2500","boxHD;":"\u2566","boxHd;":"\u2564","boxhD;":"\u2565","boxhd;":"\u252c","boxHU;":"\u2569","boxHu;":"\u2567","boxhU;":"\u2568","boxhu;":"\u2534","boxminus;":"\u229f","boxplus;":"\u229e","boxtimes;":"\u22a0","boxUL;":"\u255d","boxUl;":"\u255c","boxuL;":"\u255b","boxul;":"\u2518","boxUR;":"\u255a","boxUr;":"\u2559","boxuR;":"\u2558","boxur;":"\u2514","boxV;":"\u2551","boxv;":"\u2502","boxVH;":"\u256c","boxVh;":"\u256b","boxvH;":"\u256a","boxvh;":"\u253c","boxVL;":"\u2563","boxVl;":"\u2562","boxvL;":"\u2561","boxvl;":"\u2524","boxVR;":"\u2560","boxVr;":"\u255f","boxvR;":"\u255e","boxvr;":"\u251c","bprime;":"\u2035","Breve;":"\u02d8","breve;":"\u02d8","brvbar":"\u00a6","brvbar;":"\u00a6","Bscr;":"\u212c","bscr;":"\ud835\udcb7","bsemi;":"\u204f","bsim;":"\u223d","bsime;":"\u22cd","bsol;":"\\","bsolb;":"\u29c5","bsolhsub;":"\u27c8","bull;":"\u2022","bullet;":"\u2022","bump;":"\u224e","bumpE;":"\u2aae","bumpe;":"\u224f","Bumpeq;":"\u224e","bumpeq;":"\u224f","Cacute;":"\u0106","cacute;":"\u0107","Cap;":"\u22d2","cap;":"\u2229","capand;":"\u2a44","capbrcup;":"\u2a49","capcap;":"\u2a4b","capcup;":"\u2a47","capdot;":"\u2a40","CapitalDifferentialD;":"\u2145","caps;":"\u2229\ufe00","caret;":"\u2041","caron;":"\u02c7","Cayleys;":"\u212d","ccaps;":"\u2a4d","Ccaron;":"\u010c","ccaron;":"\u010d","Ccedil":"\u00c7","ccedil":"\u00e7","Ccedil;":"\u00c7","ccedil;":"\u00e7","Ccirc;":"\u0108","ccirc;":"\u0109","Cconint;":"\u2230","ccups;":"\u2a4c","ccupssm;":"\u2a50","Cdot;":"\u010a","cdot;":"\u010b","cedil":"\u00b8","cedil;":"\u00b8","Cedilla;":"\u00b8","cemptyv;":"\u29b2","cent":"\u00a2","cent;":"\u00a2","CenterDot;":"\u00b7","centerdot;":"\u00b7","Cfr;":"\u212d","cfr;":"\ud835\udd20","CHcy;":"\u0427","chcy;":"\u0447","check;":"\u2713","checkmark;":"\u2713","Chi;":"\u03a7","chi;":"\u03c7","cir;":"\u25cb","circ;":"\u02c6","circeq;":"\u2257","circlearrowleft;":"\u21ba","circlearrowright;":"\u21bb","circledast;":"\u229b","circledcirc;":"\u229a","circleddash;":"\u229d","CircleDot;":"\u2299","circledR;":"\u00ae","circledS;":"\u24c8","CircleMinus;":"\u2296","CirclePlus;":"\u2295","CircleTimes;":"\u2297","cirE;":"\u29c3","cire;":"\u2257","cirfnint;":"\u2a10","cirmid;":"\u2aef","cirscir;":"\u29c2","ClockwiseContourIntegral;":"\u2232","CloseCurlyDoubleQuote;":"\u201d","CloseCurlyQuote;":"\u2019","clubs;":"\u2663","clubsuit;":"\u2663","Colon;":"\u2237","colon;":":","Colone;":"\u2a74","colone;":"\u2254","coloneq;":"\u2254","comma;":",","commat;":"@","comp;":"\u2201","compfn;":"\u2218","complement;":"\u2201","complexes;":"\u2102","cong;":"\u2245","congdot;":"\u2a6d","Congruent;":"\u2261","Conint;":"\u222f","conint;":"\u222e","ContourIntegral;":"\u222e","Copf;":"\u2102","copf;":"\ud835\udd54","coprod;":"\u2210","Coproduct;":"\u2210","COPY":"\u00a9","copy":"\u00a9","COPY;":"\u00a9","copy;":"\u00a9","copysr;":"\u2117","CounterClockwiseContourIntegral;":"\u2233","crarr;":"\u21b5","Cross;":"\u2a2f","cross;":"\u2717","Cscr;":"\ud835\udc9e","cscr;":"\ud835\udcb8","csub;":"\u2acf","csube;":"\u2ad1","csup;":"\u2ad0","csupe;":"\u2ad2","ctdot;":"\u22ef","cudarrl;":"\u2938","cudarrr;":"\u2935","cuepr;":"\u22de","cuesc;":"\u22df","cularr;":"\u21b6","cularrp;":"\u293d","Cup;":"\u22d3","cup;":"\u222a","cupbrcap;":"\u2a48","CupCap;":"\u224d","cupcap;":"\u2a46","cupcup;":"\u2a4a","cupdot;":"\u228d","cupor;":"\u2a45","cups;":"\u222a\ufe00","curarr;":"\u21b7","curarrm;":"\u293c","curlyeqprec;":"\u22de","curlyeqsucc;":"\u22df","curlyvee;":"\u22ce","curlywedge;":"\u22cf","curren":"\u00a4","curren;":"\u00a4","curvearrowleft;":"\u21b6","curvearrowright;":"\u21b7","cuvee;":"\u22ce","cuwed;":"\u22cf","cwconint;":"\u2232","cwint;":"\u2231","cylcty;":"\u232d","Dagger;":"\u2021","dagger;":"\u2020","daleth;":"\u2138","Darr;":"\u21a1","dArr;":"\u21d3","darr;":"\u2193","dash;":"\u2010","Dashv;":"\u2ae4","dashv;":"\u22a3","dbkarow;":"\u290f","dblac;":"\u02dd","Dcaron;":"\u010e","dcaron;":"\u010f","Dcy;":"\u0414","dcy;":"\u0434","DD;":"\u2145","dd;":"\u2146","ddagger;":"\u2021","ddarr;":"\u21ca","DDotrahd;":"\u2911","ddotseq;":"\u2a77","deg":"\u00b0","deg;":"\u00b0","Del;":"\u2207","Delta;":"\u0394","delta;":"\u03b4","demptyv;":"\u29b1","dfisht;":"\u297f","Dfr;":"\ud835\udd07","dfr;":"\ud835\udd21","dHar;":"\u2965","dharl;":"\u21c3","dharr;":"\u21c2","DiacriticalAcute;":"\u00b4","DiacriticalDot;":"\u02d9","DiacriticalDoubleAcute;":"\u02dd","DiacriticalGrave;":"`","DiacriticalTilde;":"\u02dc","diam;":"\u22c4","Diamond;":"\u22c4","diamond;":"\u22c4","diamondsuit;":"\u2666","diams;":"\u2666","die;":"\u00a8","DifferentialD;":"\u2146","digamma;":"\u03dd","disin;":"\u22f2","div;":"\u00f7","divide":"\u00f7","divide;":"\u00f7","divideontimes;":"\u22c7","divonx;":"\u22c7","DJcy;":"\u0402","djcy;":"\u0452","dlcorn;":"\u231e","dlcrop;":"\u230d","dollar;":"$","Dopf;":"\ud835\udd3b","dopf;":"\ud835\udd55","Dot;":"\u00a8","dot;":"\u02d9","DotDot;":"\u20dc","doteq;":"\u2250","doteqdot;":"\u2251","DotEqual;":"\u2250","dotminus;":"\u2238","dotplus;":"\u2214","dotsquare;":"\u22a1","doublebarwedge;":"\u2306","DoubleContourIntegral;":"\u222f","DoubleDot;":"\u00a8","DoubleDownArrow;":"\u21d3","DoubleLeftArrow;":"\u21d0","DoubleLeftRightArrow;":"\u21d4","DoubleLeftTee;":"\u2ae4","DoubleLongLeftArrow;":"\u27f8","DoubleLongLeftRightArrow;":"\u27fa","DoubleLongRightArrow;":"\u27f9","DoubleRightArrow;":"\u21d2","DoubleRightTee;":"\u22a8","DoubleUpArrow;":"\u21d1","DoubleUpDownArrow;":"\u21d5","DoubleVerticalBar;":"\u2225","DownArrow;":"\u2193","Downarrow;":"\u21d3","downarrow;":"\u2193","DownArrowBar;":"\u2913","DownArrowUpArrow;":"\u21f5","DownBreve;":"\u0311","downdownarrows;":"\u21ca","downharpoonleft;":"\u21c3","downharpoonright;":"\u21c2","DownLeftRightVector;":"\u2950","DownLeftTeeVector;":"\u295e","DownLeftVector;":"\u21bd","DownLeftVectorBar;":"\u2956","DownRightTeeVector;":"\u295f","DownRightVector;":"\u21c1","DownRightVectorBar;":"\u2957","DownTee;":"\u22a4","DownTeeArrow;":"\u21a7","drbkarow;":"\u2910","drcorn;":"\u231f","drcrop;":"\u230c","Dscr;":"\ud835\udc9f","dscr;":"\ud835\udcb9","DScy;":"\u0405","dscy;":"\u0455","dsol;":"\u29f6","Dstrok;":"\u0110","dstrok;":"\u0111","dtdot;":"\u22f1","dtri;":"\u25bf","dtrif;":"\u25be","duarr;":"\u21f5","duhar;":"\u296f","dwangle;":"\u29a6","DZcy;":"\u040f","dzcy;":"\u045f","dzigrarr;":"\u27ff","Eacute":"\u00c9","eacute":"\u00e9","Eacute;":"\u00c9","eacute;":"\u00e9","easter;":"\u2a6e","Ecaron;":"\u011a","ecaron;":"\u011b","ecir;":"\u2256","Ecirc":"\u00ca","ecirc":"\u00ea","Ecirc;":"\u00ca","ecirc;":"\u00ea","ecolon;":"\u2255","Ecy;":"\u042d","ecy;":"\u044d","eDDot;":"\u2a77","Edot;":"\u0116","eDot;":"\u2251","edot;":"\u0117","ee;":"\u2147","efDot;":"\u2252","Efr;":"\ud835\udd08","efr;":"\ud835\udd22","eg;":"\u2a9a","Egrave":"\u00c8","egrave":"\u00e8","Egrave;":"\u00c8","egrave;":"\u00e8","egs;":"\u2a96","egsdot;":"\u2a98","el;":"\u2a99","Element;":"\u2208","elinters;":"\u23e7","ell;":"\u2113","els;":"\u2a95","elsdot;":"\u2a97","Emacr;":"\u0112","emacr;":"\u0113","empty;":"\u2205","emptyset;":"\u2205","EmptySmallSquare;":"\u25fb","emptyv;":"\u2205","EmptyVerySmallSquare;":"\u25ab","emsp13;":"\u2004","emsp14;":"\u2005","emsp;":"\u2003","ENG;":"\u014a","eng;":"\u014b","ensp;":"\u2002","Eogon;":"\u0118","eogon;":"\u0119","Eopf;":"\ud835\udd3c","eopf;":"\ud835\udd56","epar;":"\u22d5","eparsl;":"\u29e3","eplus;":"\u2a71","epsi;":"\u03b5","Epsilon;":"\u0395","epsilon;":"\u03b5","epsiv;":"\u03f5","eqcirc;":"\u2256","eqcolon;":"\u2255","eqsim;":"\u2242","eqslantgtr;":"\u2a96","eqslantless;":"\u2a95","Equal;":"\u2a75","equals;":"=","EqualTilde;":"\u2242","equest;":"\u225f","Equilibrium;":"\u21cc","equiv;":"\u2261","equivDD;":"\u2a78","eqvparsl;":"\u29e5","erarr;":"\u2971","erDot;":"\u2253","Escr;":"\u2130","escr;":"\u212f","esdot;":"\u2250","Esim;":"\u2a73","esim;":"\u2242","Eta;":"\u0397","eta;":"\u03b7","ETH":"\u00d0","eth":"\u00f0","ETH;":"\u00d0","eth;":"\u00f0","Euml":"\u00cb","euml":"\u00eb","Euml;":"\u00cb","euml;":"\u00eb","euro;":"\u20ac","excl;":"!","exist;":"\u2203","Exists;":"\u2203","expectation;":"\u2130","ExponentialE;":"\u2147","exponentiale;":"\u2147","fallingdotseq;":"\u2252","Fcy;":"\u0424","fcy;":"\u0444","female;":"\u2640","ffilig;":"\ufb03","fflig;":"\ufb00","ffllig;":"\ufb04","Ffr;":"\ud835\udd09","ffr;":"\ud835\udd23","filig;":"\ufb01","FilledSmallSquare;":"\u25fc","FilledVerySmallSquare;":"\u25aa","fjlig;":"fj","flat;":"\u266d","fllig;":"\ufb02","fltns;":"\u25b1","fnof;":"\u0192","Fopf;":"\ud835\udd3d","fopf;":"\ud835\udd57","ForAll;":"\u2200","forall;":"\u2200","fork;":"\u22d4","forkv;":"\u2ad9","Fouriertrf;":"\u2131","fpartint;":"\u2a0d","frac12":"\u00bd","frac12;":"\u00bd","frac13;":"\u2153","frac14":"\u00bc","frac14;":"\u00bc","frac15;":"\u2155","frac16;":"\u2159","frac18;":"\u215b","frac23;":"\u2154","frac25;":"\u2156","frac34":"\u00be","frac34;":"\u00be","frac35;":"\u2157","frac38;":"\u215c","frac45;":"\u2158","frac56;":"\u215a","frac58;":"\u215d","frac78;":"\u215e","frasl;":"\u2044","frown;":"\u2322","Fscr;":"\u2131","fscr;":"\ud835\udcbb","gacute;":"\u01f5","Gamma;":"\u0393","gamma;":"\u03b3","Gammad;":"\u03dc","gammad;":"\u03dd","gap;":"\u2a86","Gbreve;":"\u011e","gbreve;":"\u011f","Gcedil;":"\u0122","Gcirc;":"\u011c","gcirc;":"\u011d","Gcy;":"\u0413","gcy;":"\u0433","Gdot;":"\u0120","gdot;":"\u0121","gE;":"\u2267","ge;":"\u2265","gEl;":"\u2a8c","gel;":"\u22db","geq;":"\u2265","geqq;":"\u2267","geqslant;":"\u2a7e","ges;":"\u2a7e","gescc;":"\u2aa9","gesdot;":"\u2a80","gesdoto;":"\u2a82","gesdotol;":"\u2a84","gesl;":"\u22db\ufe00","gesles;":"\u2a94","Gfr;":"\ud835\udd0a","gfr;":"\ud835\udd24","Gg;":"\u22d9","gg;":"\u226b","ggg;":"\u22d9","gimel;":"\u2137","GJcy;":"\u0403","gjcy;":"\u0453","gl;":"\u2277","gla;":"\u2aa5","glE;":"\u2a92","glj;":"\u2aa4","gnap;":"\u2a8a","gnapprox;":"\u2a8a","gnE;":"\u2269","gne;":"\u2a88","gneq;":"\u2a88","gneqq;":"\u2269","gnsim;":"\u22e7","Gopf;":"\ud835\udd3e","gopf;":"\ud835\udd58","grave;":"`","GreaterEqual;":"\u2265","GreaterEqualLess;":"\u22db","GreaterFullEqual;":"\u2267","GreaterGreater;":"\u2aa2","GreaterLess;":"\u2277","GreaterSlantEqual;":"\u2a7e","GreaterTilde;":"\u2273","Gscr;":"\ud835\udca2","gscr;":"\u210a","gsim;":"\u2273","gsime;":"\u2a8e","gsiml;":"\u2a90","GT":">","gt":">","GT;":">","Gt;":"\u226b","gt;":">","gtcc;":"\u2aa7","gtcir;":"\u2a7a","gtdot;":"\u22d7","gtlPar;":"\u2995","gtquest;":"\u2a7c","gtrapprox;":"\u2a86","gtrarr;":"\u2978","gtrdot;":"\u22d7","gtreqless;":"\u22db","gtreqqless;":"\u2a8c","gtrless;":"\u2277","gtrsim;":"\u2273","gvertneqq;":"\u2269\ufe00","gvnE;":"\u2269\ufe00","Hacek;":"\u02c7","hairsp;":"\u200a","half;":"\u00bd","hamilt;":"\u210b","HARDcy;":"\u042a","hardcy;":"\u044a","hArr;":"\u21d4","harr;":"\u2194","harrcir;":"\u2948","harrw;":"\u21ad","Hat;":"^","hbar;":"\u210f","Hcirc;":"\u0124","hcirc;":"\u0125","hearts;":"\u2665","heartsuit;":"\u2665","hellip;":"\u2026","hercon;":"\u22b9","Hfr;":"\u210c","hfr;":"\ud835\udd25","HilbertSpace;":"\u210b","hksearow;":"\u2925","hkswarow;":"\u2926","hoarr;":"\u21ff","homtht;":"\u223b","hookleftarrow;":"\u21a9","hookrightarrow;":"\u21aa","Hopf;":"\u210d","hopf;":"\ud835\udd59","horbar;":"\u2015","HorizontalLine;":"\u2500","Hscr;":"\u210b","hscr;":"\ud835\udcbd","hslash;":"\u210f","Hstrok;":"\u0126","hstrok;":"\u0127","HumpDownHump;":"\u224e","HumpEqual;":"\u224f","hybull;":"\u2043","hyphen;":"\u2010","Iacute":"\u00cd","iacute":"\u00ed","Iacute;":"\u00cd","iacute;":"\u00ed","ic;":"\u2063","Icirc":"\u00ce","icirc":"\u00ee","Icirc;":"\u00ce","icirc;":"\u00ee","Icy;":"\u0418","icy;":"\u0438","Idot;":"\u0130","IEcy;":"\u0415","iecy;":"\u0435","iexcl":"\u00a1","iexcl;":"\u00a1","iff;":"\u21d4","Ifr;":"\u2111","ifr;":"\ud835\udd26","Igrave":"\u00cc","igrave":"\u00ec","Igrave;":"\u00cc","igrave;":"\u00ec","ii;":"\u2148","iiiint;":"\u2a0c","iiint;":"\u222d","iinfin;":"\u29dc","iiota;":"\u2129","IJlig;":"\u0132","ijlig;":"\u0133","Im;":"\u2111","Imacr;":"\u012a","imacr;":"\u012b","image;":"\u2111","ImaginaryI;":"\u2148","imagline;":"\u2110","imagpart;":"\u2111","imath;":"\u0131","imof;":"\u22b7","imped;":"\u01b5","Implies;":"\u21d2","in;":"\u2208","incare;":"\u2105","infin;":"\u221e","infintie;":"\u29dd","inodot;":"\u0131","Int;":"\u222c","int;":"\u222b","intcal;":"\u22ba","integers;":"\u2124","Integral;":"\u222b","intercal;":"\u22ba","Intersection;":"\u22c2","intlarhk;":"\u2a17","intprod;":"\u2a3c","InvisibleComma;":"\u2063","InvisibleTimes;":"\u2062","IOcy;":"\u0401","iocy;":"\u0451","Iogon;":"\u012e","iogon;":"\u012f","Iopf;":"\ud835\udd40","iopf;":"\ud835\udd5a","Iota;":"\u0399","iota;":"\u03b9","iprod;":"\u2a3c","iquest":"\u00bf","iquest;":"\u00bf","Iscr;":"\u2110","iscr;":"\ud835\udcbe","isin;":"\u2208","isindot;":"\u22f5","isinE;":"\u22f9","isins;":"\u22f4","isinsv;":"\u22f3","isinv;":"\u2208","it;":"\u2062","Itilde;":"\u0128","itilde;":"\u0129","Iukcy;":"\u0406","iukcy;":"\u0456","Iuml":"\u00cf","iuml":"\u00ef","Iuml;":"\u00cf","iuml;":"\u00ef","Jcirc;":"\u0134","jcirc;":"\u0135","Jcy;":"\u0419","jcy;":"\u0439","Jfr;":"\ud835\udd0d","jfr;":"\ud835\udd27","jmath;":"\u0237","Jopf;":"\ud835\udd41","jopf;":"\ud835\udd5b","Jscr;":"\ud835\udca5","jscr;":"\ud835\udcbf","Jsercy;":"\u0408","jsercy;":"\u0458","Jukcy;":"\u0404","jukcy;":"\u0454","Kappa;":"\u039a","kappa;":"\u03ba","kappav;":"\u03f0","Kcedil;":"\u0136","kcedil;":"\u0137","Kcy;":"\u041a","kcy;":"\u043a","Kfr;":"\ud835\udd0e","kfr;":"\ud835\udd28","kgreen;":"\u0138","KHcy;":"\u0425","khcy;":"\u0445","KJcy;":"\u040c","kjcy;":"\u045c","Kopf;":"\ud835\udd42","kopf;":"\ud835\udd5c","Kscr;":"\ud835\udca6","kscr;":"\ud835\udcc0","lAarr;":"\u21da","Lacute;":"\u0139","lacute;":"\u013a","laemptyv;":"\u29b4","lagran;":"\u2112","Lambda;":"\u039b","lambda;":"\u03bb","Lang;":"\u27ea","lang;":"\u27e8","langd;":"\u2991","langle;":"\u27e8","lap;":"\u2a85","Laplacetrf;":"\u2112","laquo":"\u00ab","laquo;":"\u00ab","Larr;":"\u219e","lArr;":"\u21d0","larr;":"\u2190","larrb;":"\u21e4","larrbfs;":"\u291f","larrfs;":"\u291d","larrhk;":"\u21a9","larrlp;":"\u21ab","larrpl;":"\u2939","larrsim;":"\u2973","larrtl;":"\u21a2","lat;":"\u2aab","lAtail;":"\u291b","latail;":"\u2919","late;":"\u2aad","lates;":"\u2aad\ufe00","lBarr;":"\u290e","lbarr;":"\u290c","lbbrk;":"\u2772","lbrace;":"{","lbrack;":"[","lbrke;":"\u298b","lbrksld;":"\u298f","lbrkslu;":"\u298d","Lcaron;":"\u013d","lcaron;":"\u013e","Lcedil;":"\u013b","lcedil;":"\u013c","lceil;":"\u2308","lcub;":"{","Lcy;":"\u041b","lcy;":"\u043b","ldca;":"\u2936","ldquo;":"\u201c","ldquor;":"\u201e","ldrdhar;":"\u2967","ldrushar;":"\u294b","ldsh;":"\u21b2","lE;":"\u2266","le;":"\u2264","LeftAngleBracket;":"\u27e8","LeftArrow;":"\u2190","Leftarrow;":"\u21d0","leftarrow;":"\u2190","LeftArrowBar;":"\u21e4","LeftArrowRightArrow;":"\u21c6","leftarrowtail;":"\u21a2","LeftCeiling;":"\u2308","LeftDoubleBracket;":"\u27e6","LeftDownTeeVector;":"\u2961","LeftDownVector;":"\u21c3","LeftDownVectorBar;":"\u2959","LeftFloor;":"\u230a","leftharpoondown;":"\u21bd","leftharpoonup;":"\u21bc","leftleftarrows;":"\u21c7","LeftRightArrow;":"\u2194","Leftrightarrow;":"\u21d4","leftrightarrow;":"\u2194","leftrightarrows;":"\u21c6","leftrightharpoons;":"\u21cb","leftrightsquigarrow;":"\u21ad","LeftRightVector;":"\u294e","LeftTee;":"\u22a3","LeftTeeArrow;":"\u21a4","LeftTeeVector;":"\u295a","leftthreetimes;":"\u22cb","LeftTriangle;":"\u22b2","LeftTriangleBar;":"\u29cf","LeftTriangleEqual;":"\u22b4","LeftUpDownVector;":"\u2951","LeftUpTeeVector;":"\u2960","LeftUpVector;":"\u21bf","LeftUpVectorBar;":"\u2958","LeftVector;":"\u21bc","LeftVectorBar;":"\u2952","lEg;":"\u2a8b","leg;":"\u22da","leq;":"\u2264","leqq;":"\u2266","leqslant;":"\u2a7d","les;":"\u2a7d","lescc;":"\u2aa8","lesdot;":"\u2a7f","lesdoto;":"\u2a81","lesdotor;":"\u2a83","lesg;":"\u22da\ufe00","lesges;":"\u2a93","lessapprox;":"\u2a85","lessdot;":"\u22d6","lesseqgtr;":"\u22da","lesseqqgtr;":"\u2a8b","LessEqualGreater;":"\u22da","LessFullEqual;":"\u2266","LessGreater;":"\u2276","lessgtr;":"\u2276","LessLess;":"\u2aa1","lesssim;":"\u2272","LessSlantEqual;":"\u2a7d","LessTilde;":"\u2272","lfisht;":"\u297c","lfloor;":"\u230a","Lfr;":"\ud835\udd0f","lfr;":"\ud835\udd29","lg;":"\u2276","lgE;":"\u2a91","lHar;":"\u2962","lhard;":"\u21bd","lharu;":"\u21bc","lharul;":"\u296a","lhblk;":"\u2584","LJcy;":"\u0409","ljcy;":"\u0459","Ll;":"\u22d8","ll;":"\u226a","llarr;":"\u21c7","llcorner;":"\u231e","Lleftarrow;":"\u21da","llhard;":"\u296b","lltri;":"\u25fa","Lmidot;":"\u013f","lmidot;":"\u0140","lmoust;":"\u23b0","lmoustache;":"\u23b0","lnap;":"\u2a89","lnapprox;":"\u2a89","lnE;":"\u2268","lne;":"\u2a87","lneq;":"\u2a87","lneqq;":"\u2268","lnsim;":"\u22e6","loang;":"\u27ec","loarr;":"\u21fd","lobrk;":"\u27e6","LongLeftArrow;":"\u27f5","Longleftarrow;":"\u27f8","longleftarrow;":"\u27f5","LongLeftRightArrow;":"\u27f7","Longleftrightarrow;":"\u27fa","longleftrightarrow;":"\u27f7","longmapsto;":"\u27fc","LongRightArrow;":"\u27f6","Longrightarrow;":"\u27f9","longrightarrow;":"\u27f6","looparrowleft;":"\u21ab","looparrowright;":"\u21ac","lopar;":"\u2985","Lopf;":"\ud835\udd43","lopf;":"\ud835\udd5d","loplus;":"\u2a2d","lotimes;":"\u2a34","lowast;":"\u2217","lowbar;":"_","LowerLeftArrow;":"\u2199","LowerRightArrow;":"\u2198","loz;":"\u25ca","lozenge;":"\u25ca","lozf;":"\u29eb","lpar;":"(","lparlt;":"\u2993","lrarr;":"\u21c6","lrcorner;":"\u231f","lrhar;":"\u21cb","lrhard;":"\u296d","lrm;":"\u200e","lrtri;":"\u22bf","lsaquo;":"\u2039","Lscr;":"\u2112","lscr;":"\ud835\udcc1","Lsh;":"\u21b0","lsh;":"\u21b0","lsim;":"\u2272","lsime;":"\u2a8d","lsimg;":"\u2a8f","lsqb;":"[","lsquo;":"\u2018","lsquor;":"\u201a","Lstrok;":"\u0141","lstrok;":"\u0142","LT":"<","lt":"<","LT;":"<","Lt;":"\u226a","lt;":"<","ltcc;":"\u2aa6","ltcir;":"\u2a79","ltdot;":"\u22d6","lthree;":"\u22cb","ltimes;":"\u22c9","ltlarr;":"\u2976","ltquest;":"\u2a7b","ltri;":"\u25c3","ltrie;":"\u22b4","ltrif;":"\u25c2","ltrPar;":"\u2996","lurdshar;":"\u294a","luruhar;":"\u2966","lvertneqq;":"\u2268\ufe00","lvnE;":"\u2268\ufe00","macr":"\u00af","macr;":"\u00af","male;":"\u2642","malt;":"\u2720","maltese;":"\u2720","Map;":"\u2905","map;":"\u21a6","mapsto;":"\u21a6","mapstodown;":"\u21a7","mapstoleft;":"\u21a4","mapstoup;":"\u21a5","marker;":"\u25ae","mcomma;":"\u2a29","Mcy;":"\u041c","mcy;":"\u043c","mdash;":"\u2014","mDDot;":"\u223a","measuredangle;":"\u2221","MediumSpace;":"\u205f","Mellintrf;":"\u2133","Mfr;":"\ud835\udd10","mfr;":"\ud835\udd2a","mho;":"\u2127","micro":"\u00b5","micro;":"\u00b5","mid;":"\u2223","midast;":"*","midcir;":"\u2af0","middot":"\u00b7","middot;":"\u00b7","minus;":"\u2212","minusb;":"\u229f","minusd;":"\u2238","minusdu;":"\u2a2a","MinusPlus;":"\u2213","mlcp;":"\u2adb","mldr;":"\u2026","mnplus;":"\u2213","models;":"\u22a7","Mopf;":"\ud835\udd44","mopf;":"\ud835\udd5e","mp;":"\u2213","Mscr;":"\u2133","mscr;":"\ud835\udcc2","mstpos;":"\u223e","Mu;":"\u039c","mu;":"\u03bc","multimap;":"\u22b8","mumap;":"\u22b8","nabla;":"\u2207","Nacute;":"\u0143","nacute;":"\u0144","nang;":"\u2220\u20d2","nap;":"\u2249","napE;":"\u2a70\u0338","napid;":"\u224b\u0338","napos;":"\u0149","napprox;":"\u2249","natur;":"\u266e","natural;":"\u266e","naturals;":"\u2115","nbsp":"\u00a0","nbsp;":"\u00a0","nbump;":"\u224e\u0338","nbumpe;":"\u224f\u0338","ncap;":"\u2a43","Ncaron;":"\u0147","ncaron;":"\u0148","Ncedil;":"\u0145","ncedil;":"\u0146","ncong;":"\u2247","ncongdot;":"\u2a6d\u0338","ncup;":"\u2a42","Ncy;":"\u041d","ncy;":"\u043d","ndash;":"\u2013","ne;":"\u2260","nearhk;":"\u2924","neArr;":"\u21d7","nearr;":"\u2197","nearrow;":"\u2197","nedot;":"\u2250\u0338","NegativeMediumSpace;":"\u200b","NegativeThickSpace;":"\u200b","NegativeThinSpace;":"\u200b","NegativeVeryThinSpace;":"\u200b","nequiv;":"\u2262","nesear;":"\u2928","nesim;":"\u2242\u0338","NestedGreaterGreater;":"\u226b","NestedLessLess;":"\u226a","NewLine;":"\n","nexist;":"\u2204","nexists;":"\u2204","Nfr;":"\ud835\udd11","nfr;":"\ud835\udd2b","ngE;":"\u2267\u0338","nge;":"\u2271","ngeq;":"\u2271","ngeqq;":"\u2267\u0338","ngeqslant;":"\u2a7e\u0338","nges;":"\u2a7e\u0338","nGg;":"\u22d9\u0338","ngsim;":"\u2275","nGt;":"\u226b\u20d2","ngt;":"\u226f","ngtr;":"\u226f","nGtv;":"\u226b\u0338","nhArr;":"\u21ce","nharr;":"\u21ae","nhpar;":"\u2af2","ni;":"\u220b","nis;":"\u22fc","nisd;":"\u22fa","niv;":"\u220b","NJcy;":"\u040a","njcy;":"\u045a","nlArr;":"\u21cd","nlarr;":"\u219a","nldr;":"\u2025","nlE;":"\u2266\u0338","nle;":"\u2270","nLeftarrow;":"\u21cd","nleftarrow;":"\u219a","nLeftrightarrow;":"\u21ce","nleftrightarrow;":"\u21ae","nleq;":"\u2270","nleqq;":"\u2266\u0338","nleqslant;":"\u2a7d\u0338","nles;":"\u2a7d\u0338","nless;":"\u226e","nLl;":"\u22d8\u0338","nlsim;":"\u2274","nLt;":"\u226a\u20d2","nlt;":"\u226e","nltri;":"\u22ea","nltrie;":"\u22ec","nLtv;":"\u226a\u0338","nmid;":"\u2224","NoBreak;":"\u2060","NonBreakingSpace;":"\u00a0","Nopf;":"\u2115","nopf;":"\ud835\udd5f","not":"\u00ac","Not;":"\u2aec","not;":"\u00ac","NotCongruent;":"\u2262","NotCupCap;":"\u226d","NotDoubleVerticalBar;":"\u2226","NotElement;":"\u2209","NotEqual;":"\u2260","NotEqualTilde;":"\u2242\u0338","NotExists;":"\u2204","NotGreater;":"\u226f","NotGreaterEqual;":"\u2271","NotGreaterFullEqual;":"\u2267\u0338","NotGreaterGreater;":"\u226b\u0338","NotGreaterLess;":"\u2279","NotGreaterSlantEqual;":"\u2a7e\u0338","NotGreaterTilde;":"\u2275","NotHumpDownHump;":"\u224e\u0338","NotHumpEqual;":"\u224f\u0338","notin;":"\u2209","notindot;":"\u22f5\u0338","notinE;":"\u22f9\u0338","notinva;":"\u2209","notinvb;":"\u22f7","notinvc;":"\u22f6","NotLeftTriangle;":"\u22ea","NotLeftTriangleBar;":"\u29cf\u0338","NotLeftTriangleEqual;":"\u22ec","NotLess;":"\u226e","NotLessEqual;":"\u2270","NotLessGreater;":"\u2278","NotLessLess;":"\u226a\u0338","NotLessSlantEqual;":"\u2a7d\u0338","NotLessTilde;":"\u2274","NotNestedGreaterGreater;":"\u2aa2\u0338","NotNestedLessLess;":"\u2aa1\u0338","notni;":"\u220c","notniva;":"\u220c","notnivb;":"\u22fe","notnivc;":"\u22fd","NotPrecedes;":"\u2280","NotPrecedesEqual;":"\u2aaf\u0338","NotPrecedesSlantEqual;":"\u22e0","NotReverseElement;":"\u220c","NotRightTriangle;":"\u22eb","NotRightTriangleBar;":"\u29d0\u0338","NotRightTriangleEqual;":"\u22ed","NotSquareSubset;":"\u228f\u0338","NotSquareSubsetEqual;":"\u22e2","NotSquareSuperset;":"\u2290\u0338","NotSquareSupersetEqual;":"\u22e3","NotSubset;":"\u2282\u20d2","NotSubsetEqual;":"\u2288","NotSucceeds;":"\u2281","NotSucceedsEqual;":"\u2ab0\u0338","NotSucceedsSlantEqual;":"\u22e1","NotSucceedsTilde;":"\u227f\u0338","NotSuperset;":"\u2283\u20d2","NotSupersetEqual;":"\u2289","NotTilde;":"\u2241","NotTildeEqual;":"\u2244","NotTildeFullEqual;":"\u2247","NotTildeTilde;":"\u2249","NotVerticalBar;":"\u2224","npar;":"\u2226","nparallel;":"\u2226","nparsl;":"\u2afd\u20e5","npart;":"\u2202\u0338","npolint;":"\u2a14","npr;":"\u2280","nprcue;":"\u22e0","npre;":"\u2aaf\u0338","nprec;":"\u2280","npreceq;":"\u2aaf\u0338","nrArr;":"\u21cf","nrarr;":"\u219b","nrarrc;":"\u2933\u0338","nrarrw;":"\u219d\u0338","nRightarrow;":"\u21cf","nrightarrow;":"\u219b","nrtri;":"\u22eb","nrtrie;":"\u22ed","nsc;":"\u2281","nsccue;":"\u22e1","nsce;":"\u2ab0\u0338","Nscr;":"\ud835\udca9","nscr;":"\ud835\udcc3","nshortmid;":"\u2224","nshortparallel;":"\u2226","nsim;":"\u2241","nsime;":"\u2244","nsimeq;":"\u2244","nsmid;":"\u2224","nspar;":"\u2226","nsqsube;":"\u22e2","nsqsupe;":"\u22e3","nsub;":"\u2284","nsubE;":"\u2ac5\u0338","nsube;":"\u2288","nsubset;":"\u2282\u20d2","nsubseteq;":"\u2288","nsubseteqq;":"\u2ac5\u0338","nsucc;":"\u2281","nsucceq;":"\u2ab0\u0338","nsup;":"\u2285","nsupE;":"\u2ac6\u0338","nsupe;":"\u2289","nsupset;":"\u2283\u20d2","nsupseteq;":"\u2289","nsupseteqq;":"\u2ac6\u0338","ntgl;":"\u2279","Ntilde":"\u00d1","ntilde":"\u00f1","Ntilde;":"\u00d1","ntilde;":"\u00f1","ntlg;":"\u2278","ntriangleleft;":"\u22ea","ntrianglelefteq;":"\u22ec","ntriangleright;":"\u22eb","ntrianglerighteq;":"\u22ed","Nu;":"\u039d","nu;":"\u03bd","num;":"#","numero;":"\u2116","numsp;":"\u2007","nvap;":"\u224d\u20d2","nVDash;":"\u22af","nVdash;":"\u22ae","nvDash;":"\u22ad","nvdash;":"\u22ac","nvge;":"\u2265\u20d2","nvgt;":">\u20d2","nvHarr;":"\u2904","nvinfin;":"\u29de","nvlArr;":"\u2902","nvle;":"\u2264\u20d2","nvlt;":"<\u20d2","nvltrie;":"\u22b4\u20d2","nvrArr;":"\u2903","nvrtrie;":"\u22b5\u20d2","nvsim;":"\u223c\u20d2","nwarhk;":"\u2923","nwArr;":"\u21d6","nwarr;":"\u2196","nwarrow;":"\u2196","nwnear;":"\u2927","Oacute":"\u00d3","oacute":"\u00f3","Oacute;":"\u00d3","oacute;":"\u00f3","oast;":"\u229b","ocir;":"\u229a","Ocirc":"\u00d4","ocirc":"\u00f4","Ocirc;":"\u00d4","ocirc;":"\u00f4","Ocy;":"\u041e","ocy;":"\u043e","odash;":"\u229d","Odblac;":"\u0150","odblac;":"\u0151","odiv;":"\u2a38","odot;":"\u2299","odsold;":"\u29bc","OElig;":"\u0152","oelig;":"\u0153","ofcir;":"\u29bf","Ofr;":"\ud835\udd12","ofr;":"\ud835\udd2c","ogon;":"\u02db","Ograve":"\u00d2","ograve":"\u00f2","Ograve;":"\u00d2","ograve;":"\u00f2","ogt;":"\u29c1","ohbar;":"\u29b5","ohm;":"\u03a9","oint;":"\u222e","olarr;":"\u21ba","olcir;":"\u29be","olcross;":"\u29bb","oline;":"\u203e","olt;":"\u29c0","Omacr;":"\u014c","omacr;":"\u014d","Omega;":"\u03a9","omega;":"\u03c9","Omicron;":"\u039f","omicron;":"\u03bf","omid;":"\u29b6","ominus;":"\u2296","Oopf;":"\ud835\udd46","oopf;":"\ud835\udd60","opar;":"\u29b7","OpenCurlyDoubleQuote;":"\u201c","OpenCurlyQuote;":"\u2018","operp;":"\u29b9","oplus;":"\u2295","Or;":"\u2a54","or;":"\u2228","orarr;":"\u21bb","ord;":"\u2a5d","order;":"\u2134","orderof;":"\u2134","ordf":"\u00aa","ordf;":"\u00aa","ordm":"\u00ba","ordm;":"\u00ba","origof;":"\u22b6","oror;":"\u2a56","orslope;":"\u2a57","orv;":"\u2a5b","oS;":"\u24c8","Oscr;":"\ud835\udcaa","oscr;":"\u2134","Oslash":"\u00d8","oslash":"\u00f8","Oslash;":"\u00d8","oslash;":"\u00f8","osol;":"\u2298","Otilde":"\u00d5","otilde":"\u00f5","Otilde;":"\u00d5","otilde;":"\u00f5","Otimes;":"\u2a37","otimes;":"\u2297","otimesas;":"\u2a36","Ouml":"\u00d6","ouml":"\u00f6","Ouml;":"\u00d6","ouml;":"\u00f6","ovbar;":"\u233d","OverBar;":"\u203e","OverBrace;":"\u23de","OverBracket;":"\u23b4","OverParenthesis;":"\u23dc","par;":"\u2225","para":"\u00b6","para;":"\u00b6","parallel;":"\u2225","parsim;":"\u2af3","parsl;":"\u2afd","part;":"\u2202","PartialD;":"\u2202","Pcy;":"\u041f","pcy;":"\u043f","percnt;":"%","period;":".","permil;":"\u2030","perp;":"\u22a5","pertenk;":"\u2031","Pfr;":"\ud835\udd13","pfr;":"\ud835\udd2d","Phi;":"\u03a6","phi;":"\u03c6","phiv;":"\u03d5","phmmat;":"\u2133","phone;":"\u260e","Pi;":"\u03a0","pi;":"\u03c0","pitchfork;":"\u22d4","piv;":"\u03d6","planck;":"\u210f","planckh;":"\u210e","plankv;":"\u210f","plus;":"+","plusacir;":"\u2a23","plusb;":"\u229e","pluscir;":"\u2a22","plusdo;":"\u2214","plusdu;":"\u2a25","pluse;":"\u2a72","PlusMinus;":"\u00b1","plusmn":"\u00b1","plusmn;":"\u00b1","plussim;":"\u2a26","plustwo;":"\u2a27","pm;":"\u00b1","Poincareplane;":"\u210c","pointint;":"\u2a15","Popf;":"\u2119","popf;":"\ud835\udd61","pound":"\u00a3","pound;":"\u00a3","Pr;":"\u2abb","pr;":"\u227a","prap;":"\u2ab7","prcue;":"\u227c","prE;":"\u2ab3","pre;":"\u2aaf","prec;":"\u227a","precapprox;":"\u2ab7","preccurlyeq;":"\u227c","Precedes;":"\u227a","PrecedesEqual;":"\u2aaf","PrecedesSlantEqual;":"\u227c","PrecedesTilde;":"\u227e","preceq;":"\u2aaf","precnapprox;":"\u2ab9","precneqq;":"\u2ab5","precnsim;":"\u22e8","precsim;":"\u227e","Prime;":"\u2033","prime;":"\u2032","primes;":"\u2119","prnap;":"\u2ab9","prnE;":"\u2ab5","prnsim;":"\u22e8","prod;":"\u220f","Product;":"\u220f","profalar;":"\u232e","profline;":"\u2312","profsurf;":"\u2313","prop;":"\u221d","Proportion;":"\u2237","Proportional;":"\u221d","propto;":"\u221d","prsim;":"\u227e","prurel;":"\u22b0","Pscr;":"\ud835\udcab","pscr;":"\ud835\udcc5","Psi;":"\u03a8","psi;":"\u03c8","puncsp;":"\u2008","Qfr;":"\ud835\udd14","qfr;":"\ud835\udd2e","qint;":"\u2a0c","Qopf;":"\u211a","qopf;":"\ud835\udd62","qprime;":"\u2057","Qscr;":"\ud835\udcac","qscr;":"\ud835\udcc6","quaternions;":"\u210d","quatint;":"\u2a16","quest;":"?","questeq;":"\u225f","QUOT":"\"","quot":"\"","QUOT;":"\"","quot;":"\"","rAarr;":"\u21db","race;":"\u223d\u0331","Racute;":"\u0154","racute;":"\u0155","radic;":"\u221a","raemptyv;":"\u29b3","Rang;":"\u27eb","rang;":"\u27e9","rangd;":"\u2992","range;":"\u29a5","rangle;":"\u27e9","raquo":"\u00bb","raquo;":"\u00bb","Rarr;":"\u21a0","rArr;":"\u21d2","rarr;":"\u2192","rarrap;":"\u2975","rarrb;":"\u21e5","rarrbfs;":"\u2920","rarrc;":"\u2933","rarrfs;":"\u291e","rarrhk;":"\u21aa","rarrlp;":"\u21ac","rarrpl;":"\u2945","rarrsim;":"\u2974","Rarrtl;":"\u2916","rarrtl;":"\u21a3","rarrw;":"\u219d","rAtail;":"\u291c","ratail;":"\u291a","ratio;":"\u2236","rationals;":"\u211a","RBarr;":"\u2910","rBarr;":"\u290f","rbarr;":"\u290d","rbbrk;":"\u2773","rbrace;":"}","rbrack;":"]","rbrke;":"\u298c","rbrksld;":"\u298e","rbrkslu;":"\u2990","Rcaron;":"\u0158","rcaron;":"\u0159","Rcedil;":"\u0156","rcedil;":"\u0157","rceil;":"\u2309","rcub;":"}","Rcy;":"\u0420","rcy;":"\u0440","rdca;":"\u2937","rdldhar;":"\u2969","rdquo;":"\u201d","rdquor;":"\u201d","rdsh;":"\u21b3","Re;":"\u211c","real;":"\u211c","realine;":"\u211b","realpart;":"\u211c","reals;":"\u211d","rect;":"\u25ad","REG":"\u00ae","reg":"\u00ae","REG;":"\u00ae","reg;":"\u00ae","ReverseElement;":"\u220b","ReverseEquilibrium;":"\u21cb","ReverseUpEquilibrium;":"\u296f","rfisht;":"\u297d","rfloor;":"\u230b","Rfr;":"\u211c","rfr;":"\ud835\udd2f","rHar;":"\u2964","rhard;":"\u21c1","rharu;":"\u21c0","rharul;":"\u296c","Rho;":"\u03a1","rho;":"\u03c1","rhov;":"\u03f1","RightAngleBracket;":"\u27e9","RightArrow;":"\u2192","Rightarrow;":"\u21d2","rightarrow;":"\u2192","RightArrowBar;":"\u21e5","RightArrowLeftArrow;":"\u21c4","rightarrowtail;":"\u21a3","RightCeiling;":"\u2309","RightDoubleBracket;":"\u27e7","RightDownTeeVector;":"\u295d","RightDownVector;":"\u21c2","RightDownVectorBar;":"\u2955","RightFloor;":"\u230b","rightharpoondown;":"\u21c1","rightharpoonup;":"\u21c0","rightleftarrows;":"\u21c4","rightleftharpoons;":"\u21cc","rightrightarrows;":"\u21c9","rightsquigarrow;":"\u219d","RightTee;":"\u22a2","RightTeeArrow;":"\u21a6","RightTeeVector;":"\u295b","rightthreetimes;":"\u22cc","RightTriangle;":"\u22b3","RightTriangleBar;":"\u29d0","RightTriangleEqual;":"\u22b5","RightUpDownVector;":"\u294f","RightUpTeeVector;":"\u295c","RightUpVector;":"\u21be","RightUpVectorBar;":"\u2954","RightVector;":"\u21c0","RightVectorBar;":"\u2953","ring;":"\u02da","risingdotseq;":"\u2253","rlarr;":"\u21c4","rlhar;":"\u21cc","rlm;":"\u200f","rmoust;":"\u23b1","rmoustache;":"\u23b1","rnmid;":"\u2aee","roang;":"\u27ed","roarr;":"\u21fe","robrk;":"\u27e7","ropar;":"\u2986","Ropf;":"\u211d","ropf;":"\ud835\udd63","roplus;":"\u2a2e","rotimes;":"\u2a35","RoundImplies;":"\u2970","rpar;":")","rpargt;":"\u2994","rppolint;":"\u2a12","rrarr;":"\u21c9","Rrightarrow;":"\u21db","rsaquo;":"\u203a","Rscr;":"\u211b","rscr;":"\ud835\udcc7","Rsh;":"\u21b1","rsh;":"\u21b1","rsqb;":"]","rsquo;":"\u2019","rsquor;":"\u2019","rthree;":"\u22cc","rtimes;":"\u22ca","rtri;":"\u25b9","rtrie;":"\u22b5","rtrif;":"\u25b8","rtriltri;":"\u29ce","RuleDelayed;":"\u29f4","ruluhar;":"\u2968","rx;":"\u211e","Sacute;":"\u015a","sacute;":"\u015b","sbquo;":"\u201a","Sc;":"\u2abc","sc;":"\u227b","scap;":"\u2ab8","Scaron;":"\u0160","scaron;":"\u0161","sccue;":"\u227d","scE;":"\u2ab4","sce;":"\u2ab0","Scedil;":"\u015e","scedil;":"\u015f","Scirc;":"\u015c","scirc;":"\u015d","scnap;":"\u2aba","scnE;":"\u2ab6","scnsim;":"\u22e9","scpolint;":"\u2a13","scsim;":"\u227f","Scy;":"\u0421","scy;":"\u0441","sdot;":"\u22c5","sdotb;":"\u22a1","sdote;":"\u2a66","searhk;":"\u2925","seArr;":"\u21d8","searr;":"\u2198","searrow;":"\u2198","sect":"\u00a7","sect;":"\u00a7","semi;":";","seswar;":"\u2929","setminus;":"\u2216","setmn;":"\u2216","sext;":"\u2736","Sfr;":"\ud835\udd16","sfr;":"\ud835\udd30","sfrown;":"\u2322","sharp;":"\u266f","SHCHcy;":"\u0429","shchcy;":"\u0449","SHcy;":"\u0428","shcy;":"\u0448","ShortDownArrow;":"\u2193","ShortLeftArrow;":"\u2190","shortmid;":"\u2223","shortparallel;":"\u2225","ShortRightArrow;":"\u2192","ShortUpArrow;":"\u2191","shy":"\u00ad","shy;":"\u00ad","Sigma;":"\u03a3","sigma;":"\u03c3","sigmaf;":"\u03c2","sigmav;":"\u03c2","sim;":"\u223c","simdot;":"\u2a6a","sime;":"\u2243","simeq;":"\u2243","simg;":"\u2a9e","simgE;":"\u2aa0","siml;":"\u2a9d","simlE;":"\u2a9f","simne;":"\u2246","simplus;":"\u2a24","simrarr;":"\u2972","slarr;":"\u2190","SmallCircle;":"\u2218","smallsetminus;":"\u2216","smashp;":"\u2a33","smeparsl;":"\u29e4","smid;":"\u2223","smile;":"\u2323","smt;":"\u2aaa","smte;":"\u2aac","smtes;":"\u2aac\ufe00","SOFTcy;":"\u042c","softcy;":"\u044c","sol;":"/","solb;":"\u29c4","solbar;":"\u233f","Sopf;":"\ud835\udd4a","sopf;":"\ud835\udd64","spades;":"\u2660","spadesuit;":"\u2660","spar;":"\u2225","sqcap;":"\u2293","sqcaps;":"\u2293\ufe00","sqcup;":"\u2294","sqcups;":"\u2294\ufe00","Sqrt;":"\u221a","sqsub;":"\u228f","sqsube;":"\u2291","sqsubset;":"\u228f","sqsubseteq;":"\u2291","sqsup;":"\u2290","sqsupe;":"\u2292","sqsupset;":"\u2290","sqsupseteq;":"\u2292","squ;":"\u25a1","Square;":"\u25a1","square;":"\u25a1","SquareIntersection;":"\u2293","SquareSubset;":"\u228f","SquareSubsetEqual;":"\u2291","SquareSuperset;":"\u2290","SquareSupersetEqual;":"\u2292","SquareUnion;":"\u2294","squarf;":"\u25aa","squf;":"\u25aa","srarr;":"\u2192","Sscr;":"\ud835\udcae","sscr;":"\ud835\udcc8","ssetmn;":"\u2216","ssmile;":"\u2323","sstarf;":"\u22c6","Star;":"\u22c6","star;":"\u2606","starf;":"\u2605","straightepsilon;":"\u03f5","straightphi;":"\u03d5","strns;":"\u00af","Sub;":"\u22d0","sub;":"\u2282","subdot;":"\u2abd","subE;":"\u2ac5","sube;":"\u2286","subedot;":"\u2ac3","submult;":"\u2ac1","subnE;":"\u2acb","subne;":"\u228a","subplus;":"\u2abf","subrarr;":"\u2979","Subset;":"\u22d0","subset;":"\u2282","subseteq;":"\u2286","subseteqq;":"\u2ac5","SubsetEqual;":"\u2286","subsetneq;":"\u228a","subsetneqq;":"\u2acb","subsim;":"\u2ac7","subsub;":"\u2ad5","subsup;":"\u2ad3","succ;":"\u227b","succapprox;":"\u2ab8","succcurlyeq;":"\u227d","Succeeds;":"\u227b","SucceedsEqual;":"\u2ab0","SucceedsSlantEqual;":"\u227d","SucceedsTilde;":"\u227f","succeq;":"\u2ab0","succnapprox;":"\u2aba","succneqq;":"\u2ab6","succnsim;":"\u22e9","succsim;":"\u227f","SuchThat;":"\u220b","Sum;":"\u2211","sum;":"\u2211","sung;":"\u266a","sup1":"\u00b9","sup1;":"\u00b9","sup2":"\u00b2","sup2;":"\u00b2","sup3":"\u00b3","sup3;":"\u00b3","Sup;":"\u22d1","sup;":"\u2283","supdot;":"\u2abe","supdsub;":"\u2ad8","supE;":"\u2ac6","supe;":"\u2287","supedot;":"\u2ac4","Superset;":"\u2283","SupersetEqual;":"\u2287","suphsol;":"\u27c9","suphsub;":"\u2ad7","suplarr;":"\u297b","supmult;":"\u2ac2","supnE;":"\u2acc","supne;":"\u228b","supplus;":"\u2ac0","Supset;":"\u22d1","supset;":"\u2283","supseteq;":"\u2287","supseteqq;":"\u2ac6","supsetneq;":"\u228b","supsetneqq;":"\u2acc","supsim;":"\u2ac8","supsub;":"\u2ad4","supsup;":"\u2ad6","swarhk;":"\u2926","swArr;":"\u21d9","swarr;":"\u2199","swarrow;":"\u2199","swnwar;":"\u292a","szlig":"\u00df","szlig;":"\u00df","Tab;":"\t","target;":"\u2316","Tau;":"\u03a4","tau;":"\u03c4","tbrk;":"\u23b4","Tcaron;":"\u0164","tcaron;":"\u0165","Tcedil;":"\u0162","tcedil;":"\u0163","Tcy;":"\u0422","tcy;":"\u0442","tdot;":"\u20db","telrec;":"\u2315","Tfr;":"\ud835\udd17","tfr;":"\ud835\udd31","there4;":"\u2234","Therefore;":"\u2234","therefore;":"\u2234","Theta;":"\u0398","theta;":"\u03b8","thetasym;":"\u03d1","thetav;":"\u03d1","thickapprox;":"\u2248","thicksim;":"\u223c","ThickSpace;":"\u205f\u200a","thinsp;":"\u2009","ThinSpace;":"\u2009","thkap;":"\u2248","thksim;":"\u223c","THORN":"\u00de","thorn":"\u00fe","THORN;":"\u00de","thorn;":"\u00fe","Tilde;":"\u223c","tilde;":"\u02dc","TildeEqual;":"\u2243","TildeFullEqual;":"\u2245","TildeTilde;":"\u2248","times":"\u00d7","times;":"\u00d7","timesb;":"\u22a0","timesbar;":"\u2a31","timesd;":"\u2a30","tint;":"\u222d","toea;":"\u2928","top;":"\u22a4","topbot;":"\u2336","topcir;":"\u2af1","Topf;":"\ud835\udd4b","topf;":"\ud835\udd65","topfork;":"\u2ada","tosa;":"\u2929","tprime;":"\u2034","TRADE;":"\u2122","trade;":"\u2122","triangle;":"\u25b5","triangledown;":"\u25bf","triangleleft;":"\u25c3","trianglelefteq;":"\u22b4","triangleq;":"\u225c","triangleright;":"\u25b9","trianglerighteq;":"\u22b5","tridot;":"\u25ec","trie;":"\u225c","triminus;":"\u2a3a","TripleDot;":"\u20db","triplus;":"\u2a39","trisb;":"\u29cd","tritime;":"\u2a3b","trpezium;":"\u23e2","Tscr;":"\ud835\udcaf","tscr;":"\ud835\udcc9","TScy;":"\u0426","tscy;":"\u0446","TSHcy;":"\u040b","tshcy;":"\u045b","Tstrok;":"\u0166","tstrok;":"\u0167","twixt;":"\u226c","twoheadleftarrow;":"\u219e","twoheadrightarrow;":"\u21a0","Uacute":"\u00da","uacute":"\u00fa","Uacute;":"\u00da","uacute;":"\u00fa","Uarr;":"\u219f","uArr;":"\u21d1","uarr;":"\u2191","Uarrocir;":"\u2949","Ubrcy;":"\u040e","ubrcy;":"\u045e","Ubreve;":"\u016c","ubreve;":"\u016d","Ucirc":"\u00db","ucirc":"\u00fb","Ucirc;":"\u00db","ucirc;":"\u00fb","Ucy;":"\u0423","ucy;":"\u0443","udarr;":"\u21c5","Udblac;":"\u0170","udblac;":"\u0171","udhar;":"\u296e","ufisht;":"\u297e","Ufr;":"\ud835\udd18","ufr;":"\ud835\udd32","Ugrave":"\u00d9","ugrave":"\u00f9","Ugrave;":"\u00d9","ugrave;":"\u00f9","uHar;":"\u2963","uharl;":"\u21bf","uharr;":"\u21be","uhblk;":"\u2580","ulcorn;":"\u231c","ulcorner;":"\u231c","ulcrop;":"\u230f","ultri;":"\u25f8","Umacr;":"\u016a","umacr;":"\u016b","uml":"\u00a8","uml;":"\u00a8","UnderBar;":"_","UnderBrace;":"\u23df","UnderBracket;":"\u23b5","UnderParenthesis;":"\u23dd","Union;":"\u22c3","UnionPlus;":"\u228e","Uogon;":"\u0172","uogon;":"\u0173","Uopf;":"\ud835\udd4c","uopf;":"\ud835\udd66","UpArrow;":"\u2191","Uparrow;":"\u21d1","uparrow;":"\u2191","UpArrowBar;":"\u2912","UpArrowDownArrow;":"\u21c5","UpDownArrow;":"\u2195","Updownarrow;":"\u21d5","updownarrow;":"\u2195","UpEquilibrium;":"\u296e","upharpoonleft;":"\u21bf","upharpoonright;":"\u21be","uplus;":"\u228e","UpperLeftArrow;":"\u2196","UpperRightArrow;":"\u2197","Upsi;":"\u03d2","upsi;":"\u03c5","upsih;":"\u03d2","Upsilon;":"\u03a5","upsilon;":"\u03c5","UpTee;":"\u22a5","UpTeeArrow;":"\u21a5","upuparrows;":"\u21c8","urcorn;":"\u231d","urcorner;":"\u231d","urcrop;":"\u230e","Uring;":"\u016e","uring;":"\u016f","urtri;":"\u25f9","Uscr;":"\ud835\udcb0","uscr;":"\ud835\udcca","utdot;":"\u22f0","Utilde;":"\u0168","utilde;":"\u0169","utri;":"\u25b5","utrif;":"\u25b4","uuarr;":"\u21c8","Uuml":"\u00dc","uuml":"\u00fc","Uuml;":"\u00dc","uuml;":"\u00fc","uwangle;":"\u29a7","vangrt;":"\u299c","varepsilon;":"\u03f5","varkappa;":"\u03f0","varnothing;":"\u2205","varphi;":"\u03d5","varpi;":"\u03d6","varpropto;":"\u221d","vArr;":"\u21d5","varr;":"\u2195","varrho;":"\u03f1","varsigma;":"\u03c2","varsubsetneq;":"\u228a\ufe00","varsubsetneqq;":"\u2acb\ufe00","varsupsetneq;":"\u228b\ufe00","varsupsetneqq;":"\u2acc\ufe00","vartheta;":"\u03d1","vartriangleleft;":"\u22b2","vartriangleright;":"\u22b3","Vbar;":"\u2aeb","vBar;":"\u2ae8","vBarv;":"\u2ae9","Vcy;":"\u0412","vcy;":"\u0432","VDash;":"\u22ab","Vdash;":"\u22a9","vDash;":"\u22a8","vdash;":"\u22a2","Vdashl;":"\u2ae6","Vee;":"\u22c1","vee;":"\u2228","veebar;":"\u22bb","veeeq;":"\u225a","vellip;":"\u22ee","Verbar;":"\u2016","verbar;":"|","Vert;":"\u2016","vert;":"|","VerticalBar;":"\u2223","VerticalLine;":"|","VerticalSeparator;":"\u2758","VerticalTilde;":"\u2240","VeryThinSpace;":"\u200a","Vfr;":"\ud835\udd19","vfr;":"\ud835\udd33","vltri;":"\u22b2","vnsub;":"\u2282\u20d2","vnsup;":"\u2283\u20d2","Vopf;":"\ud835\udd4d","vopf;":"\ud835\udd67","vprop;":"\u221d","vrtri;":"\u22b3","Vscr;":"\ud835\udcb1","vscr;":"\ud835\udccb","vsubnE;":"\u2acb\ufe00","vsubne;":"\u228a\ufe00","vsupnE;":"\u2acc\ufe00","vsupne;":"\u228b\ufe00","Vvdash;":"\u22aa","vzigzag;":"\u299a","Wcirc;":"\u0174","wcirc;":"\u0175","wedbar;":"\u2a5f","Wedge;":"\u22c0","wedge;":"\u2227","wedgeq;":"\u2259","weierp;":"\u2118","Wfr;":"\ud835\udd1a","wfr;":"\ud835\udd34","Wopf;":"\ud835\udd4e","wopf;":"\ud835\udd68","wp;":"\u2118","wr;":"\u2240","wreath;":"\u2240","Wscr;":"\ud835\udcb2","wscr;":"\ud835\udccc","xcap;":"\u22c2","xcirc;":"\u25ef","xcup;":"\u22c3","xdtri;":"\u25bd","Xfr;":"\ud835\udd1b","xfr;":"\ud835\udd35","xhArr;":"\u27fa","xharr;":"\u27f7","Xi;":"\u039e","xi;":"\u03be","xlArr;":"\u27f8","xlarr;":"\u27f5","xmap;":"\u27fc","xnis;":"\u22fb","xodot;":"\u2a00","Xopf;":"\ud835\udd4f","xopf;":"\ud835\udd69","xoplus;":"\u2a01","xotime;":"\u2a02","xrArr;":"\u27f9","xrarr;":"\u27f6","Xscr;":"\ud835\udcb3","xscr;":"\ud835\udccd","xsqcup;":"\u2a06","xuplus;":"\u2a04","xutri;":"\u25b3","xvee;":"\u22c1","xwedge;":"\u22c0","Yacute":"\u00dd","yacute":"\u00fd","Yacute;":"\u00dd","yacute;":"\u00fd","YAcy;":"\u042f","yacy;":"\u044f","Ycirc;":"\u0176","ycirc;":"\u0177","Ycy;":"\u042b","ycy;":"\u044b","yen":"\u00a5","yen;":"\u00a5","Yfr;":"\ud835\udd1c","yfr;":"\ud835\udd36","YIcy;":"\u0407","yicy;":"\u0457","Yopf;":"\ud835\udd50","yopf;":"\ud835\udd6a","Yscr;":"\ud835\udcb4","yscr;":"\ud835\udcce","YUcy;":"\u042e","yucy;":"\u044e","yuml":"\u00ff","Yuml;":"\u0178","yuml;":"\u00ff","Zacute;":"\u0179","zacute;":"\u017a","Zcaron;":"\u017d","zcaron;":"\u017e","Zcy;":"\u0417","zcy;":"\u0437","Zdot;":"\u017b","zdot;":"\u017c","zeetrf;":"\u2128","ZeroWidthSpace;":"\u200b","Zeta;":"\u0396","zeta;":"\u03b6","Zfr;":"\u2128","zfr;":"\ud835\udd37","ZHcy;":"\u0416","zhcy;":"\u0436","zigrarr;":"\u21dd","Zopf;":"\u2124","zopf;":"\ud835\udd6b","Zscr;":"\ud835\udcb5","zscr;":"\ud835\udccf","zwj;":"\u200d","zwnj;":"\u200c"};
var PY_WS = "[\\t\\n\\r\\f\\v\\x1c-\\x1f \\x85\\xa0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000]";
var PY_NWS = "[^\\t\\n\\r\\f\\v\\x1c-\\x1f \\x85\\xa0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000]";
function pyStrip(s) { var re = new RegExp("^" + PY_WS + "+|" + PY_WS + "+$", "g"); return String(s).replace(re, ""); }
function pyRStripNL(s) { return String(s).replace(new RegExp(PY_WS + "+$", ""), ""); }
var INVALID_CHARREFS = {0x00:"\ufffd",0x0d:"\r",0x80:"\u20ac",0x82:"\u201a",0x83:"\u0192",0x84:"\u201e",0x85:"\u2026",0x86:"\u2020",0x87:"\u2021",0x88:"\u02c6",0x89:"\u2030",0x8a:"\u0160",0x8b:"\u2039",0x8c:"\u0152",0x8e:"\u017d",0x91:"\u2018",0x92:"\u2019",0x93:"\u201c",0x94:"\u201d",0x95:"\u2022",0x96:"\u2013",0x97:"\u2014",0x98:"\u02dc",0x99:"\u2122",0x9a:"\u0161",0x9b:"\u203a",0x9c:"\u0153",0x9e:"\u017e",0x9f:"\u0178"};
var INVALID_CODEPOINTS = {};
(function () {
  var a, r = [[1,8],[0xe,0x1f],[0x7f,0x9f],[0xfdd0,0xfdef]];
  r.forEach(function (p) { for (a = p[0]; a <= p[1]; a++) INVALID_CODEPOINTS[a] = 1; });
  INVALID_CODEPOINTS[0xb] = 1;
  for (a = 0; a <= 0x10; a++) { INVALID_CODEPOINTS[(a << 16) | 0xfffe] = 1; INVALID_CODEPOINTS[(a << 16) | 0xffff] = 1; }
})();
function unescapeHtml(s) {
  s = String(s);
  if (s.indexOf("&") < 0) return s;
  var re = /&(#[0-9]+;?|#[xX][0-9a-fA-F]+;?|[^\t\n\f <&#;]{1,32};?)/g;
  return s.replace(re, function (all, ref) {
    if (ref.charAt(0) === "#") {
      var num;
      if (ref.charAt(1) === "x" || ref.charAt(1) === "X") num = parseInt(ref.slice(2).replace(/;$/, ""), 16);
      else num = parseInt(ref.slice(1).replace(/;$/, ""), 10);
      if (num in INVALID_CHARREFS) return INVALID_CHARREFS[num];
      if ((num >= 0xD800 && num <= 0xDFFF) || num > 0x10FFFF) return "\ufffd";
      if (num in INVALID_CODEPOINTS) return "";
      return String.fromCodePoint(num);
    }
    if (Object.prototype.hasOwnProperty.call(HTML5_ENTITIES, ref)) return HTML5_ENTITIES[ref];
    for (var x = ref.length - 1; x > 1; x--) {
      var pre = ref.slice(0, x);
      if (Object.prototype.hasOwnProperty.call(HTML5_ENTITIES, pre)) return HTML5_ENTITIES[pre] + ref.slice(x);
    }
    return "&" + ref;
  });
}
var ATTR_CHARREF = /&(#[0-9]+|#[xX][0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]*)[;]?=?/g;
function unescapeAttrValue(s) {
  // Python attr_charref: &(#[0-9]+|#[xX][0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]*)[;=]?
  var re = /&(#[0-9]+|#[xX][0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]*)(?:[;=])?/g;
  return s.replace(re, function (ref) {
    if (ref.charAt(1) === "#") return unescapeHtml(ref);
    if (ref.charAt(ref.length - 1) !== "=" && Object.prototype.hasOwnProperty.call(HTML5_ENTITIES, ref.slice(1))) return unescapeHtml(ref);
    return ref;
  });
}

function HtmlNode(tag, attrs, parent) {
  this.tag = tag; this.attrs = attrs || {}; this.kids = []; this.parent = parent || null;
  this.nodeType = 1;
}
Object.defineProperty(HtmlNode.prototype, "tagName", {get: function () { return this.tag.toUpperCase(); }});
Object.defineProperty(HtmlNode.prototype, "textContent", {get: function () { return nodeText(this); }});
HtmlNode.prototype.getAttribute = function (name) {
  if (!Object.prototype.hasOwnProperty.call(this.attrs, name)) return null;
  var v = this.attrs[name];
  return v === null ? "" : v;
};
function nodeChildren(n) {
  // DOM-like child list: text strings become text nodes (cached)
  if (!n._domKids) {
    n._domKids = n.kids.map(function (c) {
      if (typeof c === "string") { var t = {nodeType: 3, nodeValue: c, parent: n}; return t; }
      return c;
    });
    for (var i = 0; i < n._domKids.length; i++) n._domKids[i].nextSibling = i + 1 < n._domKids.length ? n._domKids[i + 1] : null;
  }
  return n._domKids;
}
Object.defineProperty(HtmlNode.prototype, "firstChild", {get: function () { var k = nodeChildren(this); return k.length ? k[0] : null; }});
function nodeText(node) {
  if (typeof node === "string") return node;
  if (node.nodeType === 3) return node.nodeValue;
  var s = "";
  for (var i = 0; i < node.kids.length; i++) s += nodeText(node.kids[i]);
  return s;
}

var VOID_TAGS = "br img hr meta link input source wbr area col".split(" ");
var WS = "(?:" + PY_WS + ")";
var RE_START_OPEN = /^<[a-zA-Z]/;
var RE_TAGFIND = new RegExp("([a-zA-Z][^\\t\\n\\r\\f />\\x00]*)(?:" + WS + "|/(?!>))*", "y");
var ATTR_NAME = "((?<=['\"" + PY_WS.slice(1, -1) + "/])" + PY_NWS.slice(0, -1) + "/>]" + PY_NWS.slice(0, -1) + "/=>]*)";
var ATTR_VAL = "(" + WS + "*=+" + WS + "*('[^']*'|\"[^\"]*\"|(?!['\"])[^>" + PY_WS.slice(1, -1) + "]*))?";
var RE_ATTRFIND = new RegExp(ATTR_NAME + ATTR_VAL + "(?:" + WS + "|/(?!>))*", "y");
var RE_LOCATE = new RegExp("<[a-zA-Z][^\\t\\n\\r\\f />\\x00]*(?:" + "(?:" + WS + "|/)*" + ATTR_NAME + ATTR_VAL + "(?:" + WS + "|/(?!>))*" + ")*" + WS + "*", "y");
var RE_ENDTAG = /<\/\s*([a-zA-Z][-.a-zA-Z0-9:_]*)\s*>/y;
var RE_COMMENTCLOSE = /--\s*>/g;

function parseHtmlTree(src) {
  var raw = String(src), n = raw.length, i = 0;
  var root = new HtmlNode("#root"), cur = root, cdata = null;
  function sticky(re, pos) { re.lastIndex = pos; var m = re.exec(raw); return (m && m.index === pos) ? m : null; }
  function starttag(tag, attrs, selfClosing) {
    var a = {};
    attrs.forEach(function (p) { a[p[0]] = p[1]; });
    var node = new HtmlNode(tag, a, cur);
    cur.kids.push(node);
    if (!selfClosing && VOID_TAGS.indexOf(tag) < 0) cur = node;
  }
  function endtag(tag) {
    var node = cur;
    while (node !== root && node.tag !== tag) node = node.parent;
    if (node !== root) cur = node.parent;
  }
  function checkWholeStartTag(pos) {
    var m = sticky(RE_LOCATE, pos);
    if (m) {
      var j = pos + m[0].length;
      var next = raw.charAt(j);
      if (j >= n) return [-1, false];
      if (next === ">") return [j + 1, true];
      if (next === "/") {
        if (raw.startsWith("/>", j)) return [j + 2, true];
        if (j + 1 >= n) return [-1, false];
        if (j > pos) return [j, true];
        return [pos + 1, true];
      }
      if (/[a-zA-Z=\/]/.test(next)) return [-1, false];
      if (j > pos) return [j, true];
      return [pos + 1, true];
    }
    return [-1, false];
  }
  function bogus(pos) { var p = raw.indexOf(">", pos + 2); return p < 0 ? n : p + 1; }
  while (i < n) {
    if (cdata) {
      var re = new RegExp("</\\s*" + cdata + "\\s*>", "ig");
      re.lastIndex = i;
      var m = re.exec(raw);
      if (!m) { if (i < n) cur.kids.push(raw.slice(i)); i = n; break; }
      if (m.index > i) cur.kids.push(raw.slice(i, m.index));
      endtag(cdata);
      cdata = null;
      i = m.index + m[0].length;
      continue;
    }
    var j = raw.indexOf("<", i);
    if (j < 0) j = n;
    if (i < j) cur.kids.push(unescapeHtml(raw.slice(i, j)));
    i = j;
    if (i >= n) break;
    if (RE_START_OPEN.test(raw.slice(i, i + 2))) {
      var w = checkWholeStartTag(i);
      var endpos = w[0];
      if (endpos < 0) { i = n; break; }
      var tm = sticky(RE_TAGFIND, i + 1);
      var k = tm ? i + 1 + tm[0].length : i + 1;
      var tag = tm ? tm[1].toLowerCase() : "";
      var attrs = [];
      while (k < endpos) {
        var am = sticky(RE_ATTRFIND, k);
        if (!am) break;
        var name = am[1], rest = am[2], val = am[3];
        if (!rest) val = null;
        else if ((val.charAt(0) === "'" && val.charAt(val.length - 1) === "'" && val.length >= 2) || (val.charAt(0) === '"' && val.charAt(val.length - 1) === '"' && val.length >= 2)) val = val.slice(1, -1);
        if (val) val = unescapeAttrValue(val);
        attrs.push([name.toLowerCase(), val]);
        k += am[0].length;
      }
      var end = pyStrip(raw.slice(k, endpos));
      if (end !== ">" && end !== "/>") { cur.kids.push(raw.slice(i, endpos)); i = endpos; continue; }
      if (end.slice(-2) === "/>") starttag(tag, attrs, true);
      else {
        starttag(tag, attrs, false);
        if (tag === "script" || tag === "style") cdata = tag;
      }
      i = endpos;
      continue;
    }
    if (raw.startsWith("</", i)) {
      if (!/[a-zA-Z]/.test(raw.charAt(i + 2))) {
        if (raw.startsWith("</>", i)) { i += 3; continue; }
        i = bogus(i); continue;
      }
      var em = sticky(RE_TAGFIND, i + 2);
      // endtag: Python uses endtagfind '</\\s*name\\s*>' first; emulate below
      var gt = raw.indexOf(">", em ? i + 2 + em[0].length : i + 2);
      var full = sticky(RE_ENDTAG, i);
      if (full) { endtag(full[1].toLowerCase()); i += full[0].length; continue; }
      if (!em) { i = bogus(i); continue; }
      endtag(em[1].toLowerCase());
      i = gt < 0 ? n : gt + 1;
      continue;
    }
    if (raw.startsWith("<!--", i)) {
      RE_COMMENTCLOSE.lastIndex = i + 4;
      var cm = RE_COMMENTCLOSE.exec(raw);
      i = cm ? cm.index + cm[0].length : n;
      continue;
    }
    if (raw.startsWith("<?", i)) { var p = raw.indexOf(">", i + 2); i = p < 0 ? n : p + 1; continue; }
    if (raw.startsWith("<!", i)) {
      if (raw.startsWith("<![CDATA[", i)) { var q = raw.indexOf("]]>", i + 3); i = q < 0 ? n : q + 3; continue; }
      if (raw.slice(i, i + 9).toLowerCase() === "<!doctype") { var g = raw.indexOf(">", i + 9); i = g < 0 ? n : g + 1; continue; }
      i = bogus(i); continue;
    }
    cur.kids.push("<");
    i += 1;
  }
  if (cdata && i < n) { /* handled above */ }
  return root;
}

/* Document-like wrapper matching the calls the converter made on a DOMParser document. */
function findAllTag(n, tag, out) {
  out = out || [];
  for (var i = 0; i < n.kids.length; i++) {
    var c = n.kids[i];
    if (typeof c === "string") continue;
    if (c.tag === tag) out.push(c);
    findAllTag(c, tag, out);
  }
  return out;
}
function findRoleNodes(n, out) {
  // Same as gpt_to_xae.html_turns: a node with data-message-author-role is taken whole, not descended into.
  for (var i = 0; i < n.kids.length; i++) {
    var c = n.kids[i];
    if (typeof c === "string") continue;
    if (c.attrs["data-message-author-role"]) { out.push(c); continue; }
    findRoleNodes(c, out);
  }
  return out;
}
function parseHtmlDoc(src) {
  var root = parseHtmlTree(src);
  var body = findAllTag(root, "body");
  return {
    root: root,
    body: body.length ? body[0] : root,
    querySelectorAll: function (sel) {
      if (sel === "[data-message-author-role]") return findRoleNodes(root, []);
      if (/^[a-zA-Z][-a-zA-Z0-9]*$/.test(sel)) return findAllTag(root, sel.toLowerCase());
      throw new Error("unsupported selector: " + sel);
    }
  };
}


/* ------------------------------------------------------------- writers */
function flatten(turns, log) {
  turns.forEach(function (t, ti) {
    t.blocks = t.blocks.map(function (b) {
      if ((b.kind === "li" || b.kind === "oli") && b.level > 0) {
        log.add("nested_list_flattened", ("turn " + (ti + 1) + " " + inlineText(b.html).slice(0, 60)).trim(), "list depth " + (b.level + 1), "written as a top-level item starting with '– ' × " + b.level);
        return {kind: "li", html: new Array(b.level + 1).join("– ") + b.html, level: 0};
      }
      return b;
    });
  });
}
function tidy(s) { return s.split(ZWSP).join("").split(LRM).join("").split("\ufeff").join("").replace(/<(strong|em)>\s*<\/\1>/g, "").replace(/ {2,}/g, " ").trim(); }
function renderXae(doc, withLabels) {
  var out = [];
  if (doc.title) out.push("<h2>" + esc(doc.title) + "</h2>");
  doc.turns.forEach(function (turn) {
    if (withLabels && turn.label) out.push("<p><strong>" + esc(turn.label) + "</strong></p>");
    var items = [];
    function flushList() {
      if (items.length) {
        var tag = items[0][0] === "oli" ? "ol" : "ul";
        out.push("<" + tag + ">" + items.map(function (it) { return "<li>" + it[1] + "</li>"; }).join("") + "</" + tag + ">");
        items = [];
      }
    }
    turn.blocks.forEach(function (b) {
      var h = tidy(b.html);
      if (!inlineText(h).trim() && b.kind !== "code") return;
      if (b.kind === "li" || b.kind === "oli") {
        if (items.length && ((items[0][0] === "oli") !== (b.kind === "oli"))) flushList();
        items.push([b.kind, h]); return;
      }
      flushList();
      if (b.kind === "h2" || b.kind === "h3") out.push("<" + b.kind + ">" + h + "</" + b.kind + ">");
      else if (b.kind === "quote") out.push("<blockquote>" + h + "</blockquote>");
      else if (b.kind === "code") out.push("<blockquote><pre>" + b.html + "</pre></blockquote>");
      else if (b.kind === "note") out.push("<p><em>" + h + "</em></p>");
      else out.push("<p>" + h + "</p>");
    });
    flushList();
  });
  return out.join("\n") + "\n";
}
function tsvCell(s) { return String(s).replace(/\r/g, "").replace(/\t/g, " ").replace(/\n/g, "\\n"); }
var TOOLNAME = {gemini: "gemini_to_xae.py", aimode: "aimode_to_xae.py", gpt: "gpt_to_xae.py"};
var SRCNAME = {gemini: "gemini", aimode: "google-search-ai-mode", gpt: "openai-gpt"};
function renderExceptions(doc, source, inputName) {
  var lines = ["#format: XAE-EXCEPTION-LOG", "#version: " + VERSION, "#tool: browser tools/xae (same rules as " + TOOLNAME[source] + ")",
    "#source: " + SRCNAME[source], "#input: " + inputName, "#columns: kind\tlocation\tdetail\taction_taken", "#entries: " + doc.log.entries.length,
    "kind\tlocation\tdetail\taction_taken"];
  doc.log.entries.forEach(function (e) { lines.push(e.map(tsvCell).join("\t")); });
  return lines.join("\n") + "\n";
}
function renderIntermediate(doc, source, inputName) {
  var lines = ["#format: XAE-INTERMEDIATE", "#version: " + VERSION, "#source: " + SRCNAME[source], "#title: " + oneLine(doc.title || "")];
  doc.header.forEach(function (p) { lines.push("#" + p[0] + ": " + oneLine(p[1])); });
  lines.push("#tool: browser tools/xae (same rules as " + TOOLNAME[source] + ")", "#input: " + inputName,
    "#tags: TURN <n> <role> <label> | H2 | H3 | P | LI <depth> | OL <n> | QUOTE | CODE | NOTE | LINK <url> <text>",
    "#inline: **bold**  *italic*  " + FENCE.charAt(0) + "code" + FENCE.charAt(0) + "  [text](url)", "#turns: " + doc.turns.length);
  doc.turns.forEach(function (turn, n) {
    lines.push("TURN\t" + (n + 1) + "\t" + turn.role + "\t" + oneLine(turn.label));
    var ol = 0;
    turn.blocks.forEach(function (b) {
      var txt = inlineToMarked(b.html);
      if (b.kind !== "oli") ol = 0;
      if (b.kind === "h2") lines.push("H2\t" + txt);
      else if (b.kind === "h3") lines.push("H3\t" + txt);
      else if (b.kind === "li") lines.push("LI\t" + (b.level || 0) + "\t" + txt);
      else if (b.kind === "oli") { ol++; lines.push("OL\t" + ol + "\t" + txt); }
      else if (b.kind === "quote") lines.push("QUOTE\t" + txt);
      else if (b.kind === "code") lines.push("CODE\t" + oneLine(inlineText(b.html)));
      else if (b.kind === "note") lines.push("NOTE\t" + txt);
      else lines.push("P\t" + txt);
      var re = /<a href="([^"]*)">([\s\S]*?)<\/a>/g, m;
      while ((m = re.exec(b.html))) lines.push("LINK\t" + decodeEntities(m[1]) + "\t" + oneLine(inlineText(m[2])));
    });
  });
  lines.push("END");
  return lines.join("\n") + "\n";
}


return {
  VERSION: VERSION,
  FENCE: FENCE,
  ZWSP: ZWSP,
  blocksOf: blocksOf,
  convertLatexDelimiters: convertLatexDelimiters,
  dedupeGeminiMath: dedupeGeminiMath,
  fixFlatMath: fixFlatMath,
  inlineText: inlineText,
  inlineToMarked: inlineToMarked,
  looksLikeHtml: looksLikeHtml,
  parseHtmlDoc: parseHtmlDoc,
  parseMarkdownBlocks: parseMarkdownBlocks,
  tagOf: tagOf,
  Log: Log,
  flatten: flatten,
  renderXae: renderXae,
  renderExceptions: renderExceptions,
  renderIntermediate: renderIntermediate,
  unescapeHtml: unescapeHtml,
  parseHtmlTree: parseHtmlTree,
  SRCNAME: SRCNAME,
};
});
