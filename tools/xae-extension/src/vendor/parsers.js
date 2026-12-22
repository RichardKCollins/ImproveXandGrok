/* parsers.js - source parsers for the X Article Editor (XAE) converter, version 1.0.0:
   Gemini, Google Search AI Mode and OpenAI GPT (text, Markdown or saved HTML).
   Pure JavaScript, zero dependencies, no browser DOM needed. Load xae-core.js first.
   Browser: <script src="./parsers.js"></script> (sets globalThis.XAEParsers); Node.js: require("./parsers.js");
   Chrome Manifest V3 safe (no eval, no new Function, no remote code).
   Same rules as gemini_to_xae.py, aimode_to_xae.py and gpt_to_xae.py in RichardKCollins/ImproveXandGrok tools/xae-converters.
   License: MIT. Richard Collins, The Internet Foundation. */
(function (root, factory) {
  "use strict";
  var core = (typeof module === "object" && module && module.exports && typeof require === "function") ? require("./xae-core.js") : root.XAECore;
  var api = factory(core);
  if (typeof module === "object" && module && module.exports) module.exports = api;
  if (root) root.XAEParsers = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (core) {
"use strict";
  if (!core) throw new Error("parsers.js needs xae-core.js to be loaded first");
  var VERSION = "1.0.0";
  var FENCE = core.FENCE;
  var ZWSP = core.ZWSP;
  var blocksOf = core.blocksOf;
  var convertLatexDelimiters = core.convertLatexDelimiters;
  var dedupeGeminiMath = core.dedupeGeminiMath;
  var fixFlatMath = core.fixFlatMath;
  var inlineText = core.inlineText;
  var inlineToMarked = core.inlineToMarked;
  var looksLikeHtml = core.looksLikeHtml;
  var parseHtmlDoc = core.parseHtmlDoc;
  var parseMarkdownBlocks = core.parseMarkdownBlocks;
  var tagOf = core.tagOf;
  var flatten = core.flatten;
  var Log = core.Log;
  var renderXae = core.renderXae;
  var renderExceptions = core.renderExceptions;
  var renderIntermediate = core.renderIntermediate;

/* -------------------------------------------------------------- Gemini */
var BADGES = ["Reddit", "SciTechDaily", "arXiv", "CosmoSim", "Wikipedia", "ResearchGate", "NASA", "CO Meeting Organizer", "YouTube", "Google Scholar", "PubMed", "Nature", "ScienceDaily"];
var CITMARK = "\u0002CITATION\u0002";
function geminiChrome(lines, log, titleHolder) {
  var out = [];
  lines.forEach(function (l) {
    var t = l.trim().replace(/^\u200e/, "").trim();
    if (t.indexOf("Page image:") === 0) { log.add("chrome_removed", "top", t.slice(0, 120), "share-page chrome removed"); return; }
    if (t === "Gemini - direct access to Google AI") { log.add("chrome_removed", "top", t, "share-page chrome removed"); return; }
    if (t.indexOf("Created with ") === 0 && t.indexOf(" Published ") >= 0) { log.add("chrome_removed", "top", t.slice(0, 160), "share-page creation/publication line removed"); return; }
    if (t.indexOf("# ") === 0 && !titleHolder[0]) { titleHolder[0] = t.slice(2).trim(); return; }
    out.push(l);
  });
  return out;
}
function geminiFetchTurns(lines) {
  var starts = [];
  lines.forEach(function (l, i) { if (l.trim().indexOf("##### You said") === 0) starts.push(i); });
  return starts.map(function (s, n) {
    var end = n + 1 < starts.length ? starts[n + 1] : lines.length;
    var body = lines.slice(s + 1, end), k = 0;
    while (k < body.length && !body[k].trim()) k++;
    var user = [];
    while (k < body.length && body[k].trim()) { user.push(body[k].trim()); k++; }
    return [user.join(" "), body.slice(k)];
  });
}
var USER_LABEL_RE = /^\s*(?:#{1,6}\s*)?(Richard wrote(?: to Gemini)?|You said|You|User|Prompt)\s*:?\s*(.*)$/i;
var AI_LABEL_RE = /^\s*(?:#{1,6}\s*)?(Gemini(?: said| produced| wrote)?|Model|Assistant|Response)\s*:?\s*(.*)$/i;
function geminiLabelTurns(lines) {
  var marks = [], bareWords = ["you", "user", "gemini"];
  lines.forEach(function (l, i) {
    var t = l.trim();
    if (!t || t.length > 400) return;
    var mu = USER_LABEL_RE.exec(t), ma = AI_LABEL_RE.exec(t);
    if (mu && (/:$/.test(t) || mu[2] || bareWords.indexOf(t.toLowerCase()) >= 0)) marks.push([i, "user", mu[2]]);
    else if (ma && (/:$/.test(t) || ma[2] || bareWords.indexOf(t.toLowerCase()) >= 0)) marks.push([i, "ai", ma[2]]);
  });
  if (!marks.some(function (m) { return m[1] === "user"; })) return null;
  var turns = [], curUser = null, curReply = [];
  marks.forEach(function (mk, n) {
    var end = n + 1 < marks.length ? marks[n + 1][0] : lines.length;
    var body = (mk[2] ? [mk[2]] : []).concat(lines.slice(mk[0] + 1, end));
    if (mk[1] === "user") {
      if (curUser !== null) turns.push([curUser, curReply]);
      curUser = body.join("\n").trim(); curReply = [];
    } else curReply = body;
  });
  if (curUser !== null) turns.push([curUser, curReply]);
  return turns;
}
function classifyNoise(lines, log, where) {
  var out = [], i = 0, n = lines.length;
  while (i < n) {
    var l = lines[i], t = l.trim();
    if (BADGES.indexOf(t) >= 0) { log.add("citation_badge_removed", where, t, "standalone source badge removed"); out.push(CITMARK); i++; continue; }
    if (t.indexOf("Opens in a new window") === 0) {
      var block = [t], j = i + 1, caps = 0;
      while (j < n && caps < 2) {
        if (!lines[j].trim()) { j++; continue; }
        if (lines[j].indexOf("Source:") >= 0) {
          block.push(lines[j].trim()); caps++; j++;
          if (block[block.length - 1].indexOf("Source:") !== 0) break;
          continue;
        }
        break;
      }
      var desc = block.filter(function (b) { return b !== "Opens in a new window"; }).join(" / ").replace(/^[\s\/]+|[\s\/]+$/g, "");
      log.add("image_omitted", where, desc.slice(0, 200) || "image", "image cannot travel on clipboard paste; note left in text, upload it in X Article Editor by hand");
      out.push("", "[Image in the Gemini conversation" + (desc ? ": " + desc : "") + ". Not included; upload by hand.]", "");
      i = j; continue;
    }
    if (t.indexOf("Source: Made with Google AI") === 0) { i++; continue; }
    if (t.indexOf("If you want to ") === 0 && /:$/.test(t)) {
      var chips = [t], j2 = i + 1;
      while (j2 < n) {
        if (!lines[j2].trim()) { j2++; continue; }
        if (lines[j2].charAt(0) === " " && lines[j2].trim().indexOf("If you want") !== 0) { chips.push(lines[j2].trim()); j2++; continue; }
        break;
      }
      if (!lines.slice(j2).some(function (x) { return x.trim(); })) { log.add("suggestion_chips_removed", where, chips.join(" / ").slice(0, 200), "trailing suggested follow-up questions removed"); break; }
    }
    out.push(l.split("<sup>?</sup>").join(""));
    i++;
  }
  return out;
}
function kindOf(line) {
  var t = line.trim();
  if (t === CITMARK) return "cit";
  if (t.indexOf("[Image in the Gemini conversation") === 0) return "note";
  if (t.charAt(0) === "|") return "table";
  if (t.charAt(0) === "#") return "heading";
  if (/^(- |\* |• )/.test(t)) return "ul";
  if (/^\d+[.)] /.test(t)) return "ol";
  return "p";
}
function isDisplayEq(t) {
  if (!/[=≃≈]/.test(t) || /[.!?:]$/.test(t)) return false;
  return (t.match(/[A-Za-z]{3,}/g) || []).filter(function (w) { return w !== "det" && w !== "const"; }).length === 0;
}
function joinFragments(lines, log, where) {
  var raw = [];
  lines.forEach(function (l) { if (l.trim()) raw.push({kind: kindOf(l), text: l.trim(), lead: l.charAt(0) === " "}); });
  raw.forEach(function (u, n) { u.cit = n + 1 < raw.length && raw[n + 1].kind === "cit"; });
  raw = raw.filter(function (u) { return u.kind !== "cit"; });
  var merged = [], joined = 0;
  raw.forEach(function (u) {
    var prev = merged.length ? merged[merged.length - 1] : null;
    if (prev && u.kind === "p" && (prev.kind === "p" || prev.kind === "ul" || prev.kind === "ol")) {
      var t = u.text, pt = prev.text, ends = /[.!?:;)"”]$/.test(pt), cont = false;
      if (u.lead || ",;—)".indexOf(t[0]) >= 0) cont = true;
      else if (!ends) cont = true;
      else if ((prev.kind === "ul" || prev.kind === "ol") && (u.cit || /:$/.test(pt))) cont = true;
      else if (/;$/.test(pt)) cont = true;
      if (cont && prev.kind === "p" && !u.lead && ",;—)".indexOf(t[0]) < 0 && isDisplayEq(pt) && (/[A-Z]/.test(t[0]) || "([\"'“".indexOf(t[0]) >= 0)) cont = false;
      if (cont) {
        prev.text = (/[(\u2014\u2013]$/.test(pt) || /^[,).;]/.test(t)) ? pt + t : pt + " " + t;
        joined++; prev.cit = u.cit; return;
      }
    }
    merged.push(Object.assign({}, u));
  });
  if (joined) log.add("fragments_rejoined", where, joined + " fragment(s)", "sentence pieces split by inline math/citations joined back into their paragraph or list item");
  var out = [];
  merged.forEach(function (u) { out.push(u.text.replace(/(?<=\w) +—(?=\w)/g, "—"), ""); });
  return out;
}
function geminiBlocks(text, log, where, fetchStyle) {
  text = dedupeGeminiMath(text, log, where);
  if (text.indexOf("\\(") >= 0 || text.indexOf("\\[") >= 0) text = convertLatexDelimiters(text, log, where);
  var lines = classifyNoise(text.split("\n"), log, where);
  if (fetchStyle) lines = joinFragments(lines, log, where);
  var blocks = parseMarkdownBlocks(lines.join("\n"), log, where);
  blocks.forEach(function (b) {
    if (b.kind === "p" && inlineText(b.html).indexOf("[Image in the Gemini conversation") === 0) b.kind = "note";
    var fixed = b.html;
    if (b.html.indexOf(ZWSP) >= 0 || /\b1 0(?:− ?| )\d+\b/.test(b.html)) fixed = fixFlatMath(b.html);
    if (inlineText(fixed) !== inlineText(b.html).split(ZWSP).join("")) log.add("flat_math_repaired", where, inlineText(b.html).slice(0, 100), "flattened math spacing repaired: " + inlineText(fixed).slice(0, 100));
    b.html = fixed;
  });
  return blocks;
}
function convertGemini(raw, doc, labels) {
  var log = doc.log, titleHolder = [doc.title];
  if (looksLikeHtml(raw) && (raw.indexOf("<user-query") >= 0 || raw.indexOf("<model-response") >= 0)) {
    var d = parseHtmlDoc(raw), users = Array.prototype.slice.call(d.querySelectorAll("user-query")), models = Array.prototype.slice.call(d.querySelectorAll("model-response"));
    if (users.length) {
      doc.header.push(["input-form", "html"]);
      users.forEach(function (u, n) {
        doc.turns.push({role: "user", label: labels.user, blocks: blocksOf(u, log, "turn " + (n + 1) + " user")});
        doc.turns.push({role: "ai", label: labels.ai, blocks: n < models.length ? blocksOf(models[n], log, "turn " + (n + 1) + " Gemini") : []});
      });
      return;
    }
  }
  if (looksLikeHtml(raw)) {
    doc.header.push(["input-form", "html (generic)"]);
    var gb = blocksOf(parseHtmlDoc(raw).body, log, "html");
    raw = gb.map(function (b) { return ({h2: "## ", h3: "### ", li: "- ", oli: "1. ", quote: "> "}[b.kind] || "") + inlineToMarked(b.html); }).join("\n\n");
    log.add("html_generic", "input", "HTML without <user-query> elements", "read as generic HTML and converted block by block");
  } else doc.header.push(["input-form", "text"]);
  var lines = geminiChrome(raw.replace(/\r\n/g, "\n").split("\n"), log, titleHolder);
  if (!doc.title && titleHolder[0]) doc.title = titleHolder[0];
  var fetchStyle = lines.some(function (l) { return l.trim().indexOf("##### You said") === 0; });
  var pairs;
  if (fetchStyle) { pairs = geminiFetchTurns(lines); doc.header.push(["turn-detection", "##### You said"]); }
  else { pairs = geminiLabelTurns(lines); doc.header.push(["turn-detection", pairs ? "speaker labels" : "none"]); }
  if (!pairs) { log.add("no_turns_found", "input", "no '##### You said' or speaker labels", "whole input treated as one Gemini reply"); pairs = [["", lines]]; }
  pairs.forEach(function (p, n) {
    if (p[0]) doc.turns.push({role: "user", label: labels.user, blocks: geminiBlocks(p[0], log, "turn " + (n + 1) + " Richard", false)});
    doc.turns.push({role: "ai", label: labels.ai, blocks: geminiBlocks(p[1].join("\n"), log, "turn " + (n + 1) + " Gemini", fetchStyle)});
  });
}

/* ------------------------------------------------------------- AI Mode */
var UI_WORDS_AI = /^(Show more|Show less|Show all|Dive deeper in AI Mode|Ask anything|Listen|Export|Copy|Good response|Bad response|Share|More|Regenerate|Search|Images|Videos|News|Maps|All|Shopping|Forums|Books|Flights|Finance|Tools|Feedback|Learn more|AI Mode)\s*$/i;
var AIM_LABEL = /^\s*(Richard wrote(?: to [^:]{1,40})?|You said|You asked|You|AI Mode produced|AI Mode said|AI Mode|Gemini(?: Neon[^:]{0,30})? produced|Search)\s*:\s*/i;
function isChrome(n) {
  var t = tagOf(n);
  if (["nav", "header", "footer", "aside"].indexOf(t) >= 0) return true;
  var role = (n.getAttribute("role") || "").toLowerCase();
  if (["navigation", "banner", "contentinfo", "complementary", "search", "dialog", "menu", "menubar", "tablist"].indexOf(role) >= 0) return true;
  if (n.getAttribute("aria-hidden") === "true" && !n.textContent.trim()) return true;
  return false;
}
function stripFrontMatter(raw, log) {
  var m = /^---\n[\s\S]*?\n---\n/.exec(raw);
  if (m) {
    var t = /^title:\s*"?(.*?)"?\s*$/m.exec(m[0]);
    log.add("front_matter_removed", "top", m[0].replace(/\n/g, " ").slice(0, 160), "article front matter removed from body");
    return [raw.slice(m[0].length), t ? t[1] : ""];
  }
  return [raw, ""];
}
function removeLabel(h, prefixLen) {
  var count = 0, i = 0;
  while (i < h.length && count < prefixLen) {
    if (h[i] === "<") { i = h.indexOf(">", i) + 1; continue; }
    if (h[i] === "&") { var j = h.indexOf(";", i); if (j > 0 && j - i <= 10) { i = j + 1; count++; continue; } }
    i++; count++;
  }
  var rest = h.slice(i).replace(/^(?:\s*<\/(?:strong|em|b|i)>)+/, "");
  ["strong", "em"].forEach(function (tag) {
    var o = (rest.match(new RegExp("<" + tag + ">", "g")) || []).length, c = (rest.match(new RegExp("</" + tag + ">", "g")) || []).length;
    if (c > o) { var k = c - o; rest = rest.replace(new RegExp("</" + tag + ">", "g"), function (m) { return k-- > 0 ? "" : m; }); }
  });
  return rest.trim();
}
function convertAIMode(raw, doc, labels) {
  var log = doc.log;
  raw = raw.replace(/\r\n/g, "\n");
  var fm = stripFrontMatter(raw, log); raw = fm[0];
  var blocks;
  if (looksLikeHtml(raw)) {
    doc.header.push(["input-form", "html"]);
    ["script", "style", "noscript", "svg"].forEach(function (tag) {
      var n = (raw.match(new RegExp("<" + tag + "\\b", "gi")) || []).length;
      if (n) log.add("chrome_removed", "input", n + " <" + tag + "> element(s)", "script/style/interface markup removed");
    });
    blocks = blocksOf(parseHtmlDoc(raw).body, log, "html", isChrome);
  } else {
    doc.header.push(["input-form", "text"]);
    var text = /\\\(|\\\[|\$\$/.test(raw) ? convertLatexDelimiters(raw, log, "text") : raw;
    blocks = parseMarkdownBlocks(text, log, "text");
  }
  var kept = [];
  blocks.forEach(function (b) {
    var t = inlineText(b.html).trim();
    if (UI_WORDS_AI.test(t)) { log.add("chrome_removed", "block", t.slice(0, 80), "AI Mode interface label removed"); return; }
    if (t.indexOf("📷") >= 0) {
      log.add("image_omitted", "block", Array.from(t).slice(-80).join(""), "camera icon marks an image in the AI Mode answer; icon removed, upload the image in X Article Editor by hand");
      b.html = b.html.split("📷").join("").replace(/\s+$/, "");
      if (!inlineText(b.html).trim()) return;
    }
    kept.push(b);
  });
  var turns = [], cur = null, labelled = false;
  kept.forEach(function (b) {
    var m = (b.kind === "p" || b.kind === "h2" || b.kind === "h3") ? AIM_LABEL.exec(inlineText(b.html)) : null;
    if (m) {
      labelled = true;
      var role = /^(AI Mode|Gemini)/i.test(m[1].trim()) ? "ai" : "user";
      cur = {role: role, label: role === "user" ? labels.user : labels.ai, blocks: []};
      turns.push(cur);
      var rest = removeLabel(b.html, m[0].length);
      if (inlineText(rest).trim()) cur.blocks.push({kind: "p", html: rest, level: 0});
      return;
    }
    if (!cur) { cur = {role: "ai", label: labels.ai, blocks: []}; turns.push(cur); }
    cur.blocks.push(b);
  });
  if (!labelled) { log.add("no_speaker_labels", "input", "no 'Richard wrote to AI Mode:' / 'AI Mode produced:' labels", "whole input treated as AI Mode answer text"); turns.forEach(function (t) { t.role = "ai"; }); }
  doc.turns = turns.filter(function (t) { return t.blocks.length; });
  if (!doc.title && fm[1]) doc.title = fm[1];
}

/* ----------------------------------------------------------------- GPT */
var GPT_USER = "(?:You said|You wrote|You|User|Prompt|Richard wrote(?: to [^:\\n]{1,40})?|Richard)";
var GPT_AI = "(?:ChatGPT said|ChatGPT wrote|ChatGPT|GPT[- \\w]{0,20}? produced|GPT[- \\w]{0,20}? said|GPT[- 0-9A-Za-z.]{0,12}|Assistant|OpenAI)";
var GPT_LABEL = new RegExp("^\\s*(?:#{1,6}\\s*|\\*\\*)?\\s*(" + GPT_USER + "|" + GPT_AI + ")\\s*:?\\s*(?:\\*\\*)?\\s*(.*)$", "i");
var GPT_USER_FULL = new RegExp("^" + GPT_USER + "$", "i");
var UI_WORDS_GPT = /^(Copy|Share|Regenerate|Good response|Bad response|Read aloud|Edit message|ChatGPT can make mistakes\. Check important info\.|Copy code)\s*$/i;
function gptRole(w) { return GPT_USER_FULL.test(w.trim()) ? "user" : "ai"; }
function gptSplitText(text) {
  var lines = text.split("\n"), marks = [], inFence = false;
  lines.forEach(function (l, i) {
    if (/^(\x60\x60\x60|~~~)/.test(l.trim())) { inFence = !inFence; return; }
    if (inFence) return;
    var m = GPT_LABEL.exec(l);
    if (!m) return;
    var word = m[1], rest = m[2], bare = l.trim().replace(/^\*+|\*+$/g, "").trim();
    if (rest) {
      var colonCheck = new RegExp(":\\s*\\**\\s*" + rest.slice(0, 10).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
      if (!colonCheck.test(l)) return;
    }
    if (!rest && bare.replace(/:$/, "").toLowerCase() !== word.toLowerCase() && !/:$/.test(bare)) return;
    if (l.length > 200) return;
    marks.push([i, gptRole(word), rest]);
  });
  if (!marks.length) return null;
  var segs = [];
  if (marks[0][0] > 0 && lines.slice(0, marks[0][0]).some(function (x) { return x.trim(); })) segs.push(["ai", lines.slice(0, marks[0][0]).join("\n")]);
  marks.forEach(function (mk, n) {
    var end = n + 1 < marks.length ? marks[n + 1][0] : lines.length;
    var body = (mk[2].trim() ? [mk[2]] : []).concat(lines.slice(mk[0] + 1, end));
    segs.push([mk[1], body.join("\n")]);
  });
  return segs;
}
function gptBlocksMd(text, log, where) {
  text = convertLatexDelimiters(text, log, where);
  var lines = [], inFence = false;
  text.split("\n").forEach(function (l) {
    if (/^(\x60\x60\x60|~~~)/.test(l.trim())) inFence = !inFence;
    if (!inFence && UI_WORDS_GPT.test(l.trim())) { log.add("chrome_removed", where, l.trim(), "GPT interface label removed"); return; }
    lines.push(l);
  });
  return parseMarkdownBlocks(lines.join("\n"), log, where);
}
function convertGPT(raw, doc, labels) {
  var log = doc.log;
  raw = raw.replace(/\r\n/g, "\n");
  var fm = stripFrontMatter(raw, log); raw = fm[0];
  if (looksLikeHtml(raw)) {
    doc.header.push(["input-form", "html"]);
    ["script", "style", "noscript", "svg"].forEach(function (tag) {
      var n = (raw.match(new RegExp("<" + tag + "\\b", "gi")) || []).length;
      if (n) log.add("chrome_removed", "input", n + " <" + tag + "> element(s)", "script/style markup removed");
    });
    var d = parseHtmlDoc(raw);
    var found = Array.prototype.slice.call(d.querySelectorAll("[data-message-author-role]"));
    var turns = [];
    if (found.length) found.forEach(function (node) { turns.push([node.getAttribute("data-message-author-role") === "user" ? "user" : "ai", node]); });
    else Array.prototype.slice.call(d.querySelectorAll("article")).forEach(function (a) {
      var m = /^(You said|ChatGPT said)\s*:?/.exec(a.textContent.trim());
      if (m) turns.push([m[1].indexOf("You") === 0 ? "user" : "ai", a]);
    });
    if (turns.length) {
      doc.header.push(["turn-detection", "data-message-author-role / article labels"]);
      turns.forEach(function (t, n) { doc.turns.push({role: t[0], label: t[0] === "user" ? labels.user : labels.ai, blocks: blocksOf(t[1], log, "turn " + (n + 1) + " " + t[0])}); });
    } else {
      var blocks = blocksOf(d.body, log, "html"), lines = [];
      blocks.forEach(function (b) {
        if (b.kind === "code") { lines.push(FENCE, inlineText(b.html), FENCE, ""); return; }
        var pre = {h2: "## ", h3: "### ", li: "- ", oli: "1. ", quote: "> "}[b.kind] || "";
        lines.push(new Array((b.level || 0) * 2 + 1).join("  ") + pre + inlineToMarked(b.html), "");
      });
      var segs = gptSplitText(lines.join("\n"));
      if (segs) segs.forEach(function (s) { doc.turns.push({role: s[0], label: s[0] === "user" ? labels.user : labels.ai, blocks: gptBlocksMd(s[1], log, s[0])}); });
      else { log.add("no_turns_found", "input", "no speaker labels in HTML", "whole input treated as one GPT reply"); doc.turns.push({role: "ai", label: labels.ai, blocks: blocks}); }
    }
  } else {
    doc.header.push(["input-form", "text/markdown"]);
    var segs2 = gptSplitText(raw);
    if (segs2) {
      doc.header.push(["turn-detection", "speaker labels"]);
      segs2.forEach(function (s, n) { doc.turns.push({role: s[0], label: s[0] === "user" ? labels.user : labels.ai, blocks: gptBlocksMd(s[1], log, "segment " + (n + 1) + " " + s[0])}); });
    } else {
      doc.header.push(["turn-detection", "none"]);
      log.add("no_turns_found", "input", "no speaker labels", "whole input treated as one GPT reply");
      doc.turns.push({role: "ai", label: labels.ai, blocks: gptBlocksMd(raw, log, "reply")});
    }
  }
  doc.turns = doc.turns.filter(function (t) { return t.blocks.length || t.role === "user"; });
}

function detectSource(raw) {
  if (/##### You said|<user-query|<model-response|Gemini - direct access to Google AI/i.test(raw)) return "gemini";
  if (/AI Mode|wrote to AI Mode/i.test(raw)) return "aimode";
  if (/chatgpt|data-message-author-role|GPT produced|ChatGPT said/i.test(raw)) return "gpt";
  if (/^\s*Gemini\s*:?\s*$/im.test(raw)) return "gemini";
  return "gpt";
}
var DEFAULT_AI = {gemini: "Gemini produced:", aimode: "AI Mode produced:", gpt: "GPT produced:"};
function convert(raw, opts) {
  opts = opts || {};
  var source = opts.source === "auto" || !opts.source ? detectSource(raw) : opts.source;
  var doc = {title: opts.title || "", header: [], turns: [], log: new Log()};
  var labels = {user: opts.userLabel || "Richard wrote:", ai: opts.aiLabel || DEFAULT_AI[source]};
  if (source === "gemini") convertGemini(raw, doc, labels);
  else if (source === "aimode") convertAIMode(raw, doc, labels);
  else convertGPT(raw, doc, labels);
  flatten(doc.turns, doc.log);
  var inputName = opts.inputName || "pasted text";
  return {source: source, doc: doc, html: renderXae(doc, !opts.noLabels), exceptions: renderExceptions(doc, source, inputName), intermediate: renderIntermediate(doc, source, inputName)};
}

return {
  VERSION: VERSION,
  CORE_VERSION: core.VERSION,
  convert: convert,
  detectSource: detectSource,
  convertGemini: convertGemini,
  convertAIMode: convertAIMode,
  convertGPT: convertGPT
};
});
