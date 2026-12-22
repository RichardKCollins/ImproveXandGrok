/* selectors.js - versioned host selector contracts for XAE Lossless Capture & Converter, version 1.0.0.
   Contracts: gemini-v1 (gemini.google.com), aimode-v1 (Google Search AI Mode on www.google.com),
   chatgpt-v1 (chatgpt.com, chat.openai.com).
   Every contract names the turn elements, how to read each turn's role, and the expand buttons.
   If a contract does not match, capture fails loudly with an error code; there is NO silent
   fallback to generic prose scraping.
   Error codes: SELECTOR_MISMATCH, TURN_COUNT_MISMATCH, COLLAPSED_NODE, EMPTY_CAPTURE, UNSUPPORTED_HOST.
   Works with a browser document, or in Node.js tests with a document from the XAE core HTML parser.
   No eval, no new Function, no remote code. License: MIT. Richard Collins, The Internet Foundation. */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module === "object" && module && module.exports) module.exports = api;
  if (root) root.XAESelectors = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
"use strict";
  var VERSION = "1.0.0";
  var CODES = {
    SELECTOR_MISMATCH: "SELECTOR_MISMATCH",
    TURN_COUNT_MISMATCH: "TURN_COUNT_MISMATCH",
    COLLAPSED_NODE: "COLLAPSED_NODE",
    EMPTY_CAPTURE: "EMPTY_CAPTURE",
    UNSUPPORTED_HOST: "UNSUPPORTED_HOST"
  };

  function attr(el, name) { return el && el.getAttribute ? el.getAttribute(name) : null; }
  function tag(el) { return el && el.tagName ? String(el.tagName).toLowerCase() : ""; }
  function all(scope, sel) { return Array.prototype.slice.call(scope.querySelectorAll(sel)); }
  function textOf(el) { return el && el.textContent ? el.textContent : ""; }

  var CONTRACTS = {
    "gemini-v1": {
      version: "gemini-v1",
      source: "gemini",
      hosts: ["gemini.google.com"],
      containers: ["chat-window", "infinite-scroller", "main"],
      turns: "user-query, model-response",
      turnTags: ["user-query", "model-response"],
      roleOf: function (el) { return tag(el) === "user-query" ? "user" : "ai"; },
      expand: ['button[aria-expanded="false"]', "user-query .expand-button", 'button[data-test-id="expand-button"]'],
      scrollers: ["infinite-scroller", "chat-window .chat-history-scroll-container", "main"]
    },
    "aimode-v1": {
      version: "aimode-v1",
      source: "aimode",
      hosts: ["www.google.com"],
      containers: ['[data-subtree="aimc"]', '[data-xid="aim-threads-container"]', "#center_col", "#main"],
      turns: '[data-scope-id="turn"], [data-xid="aim-turn"], div[data-turn-index]',
      turnTags: null,
      roleOf: function (el) {
        var r = (attr(el, "data-turn-role") || attr(el, "data-role") || "").toLowerCase();
        if (r === "user" || r === "question") return "user";
        if (r === "assistant" || r === "ai" || r === "answer" || r === "model") return "ai";
        return "turn";
      },
      expand: ['button[aria-expanded="false"]', '[role="button"][aria-expanded="false"]'],
      scrollers: ['[data-subtree="aimc"]', "#center_col"]
    },
    "chatgpt-v1": {
      version: "chatgpt-v1",
      source: "gpt",
      hosts: ["chatgpt.com", "chat.openai.com"],
      containers: ["main", '[role="main"]'],
      turns: "[data-message-author-role]",
      turnTags: null,
      roleOf: function (el) {
        var r = (attr(el, "data-message-author-role") || "").toLowerCase();
        if (r === "user") return "user";
        if (r === "assistant") return "ai";
        return "other";
      },
      expand: ['button[aria-expanded="false"]'],
      scrollers: ["main", '[role="main"]']
    }
  };

  function parseUrl(url) {
    try { var u = new URL(url); return {host: u.hostname.toLowerCase(), search: u.search || "", path: u.pathname || ""}; }
    catch (e) { return null; }
  }

  /* Pick the contract for a URL, or return {error: UNSUPPORTED_HOST}. */
  function contractForUrl(url) {
    var p = parseUrl(url);
    if (!p) return {error: CODES.UNSUPPORTED_HOST, detail: "URL could not be parsed: " + String(url)};
    if (p.host === "gemini.google.com") return {contract: CONTRACTS["gemini-v1"], host: p.host};
    if (p.host === "chatgpt.com" || p.host === "chat.openai.com") return {contract: CONTRACTS["chatgpt-v1"], host: p.host};
    if (p.host === "www.google.com") {
      var q = p.search;
      var isAIMode = /[?&]udm=50(?:&|$)/.test(q) || /^\/aimode/.test(p.path) || /[?&]aep=/.test(q);
      if (isAIMode) return {contract: CONTRACTS["aimode-v1"], host: p.host};
      return {error: CODES.UNSUPPORTED_HOST, detail: "www.google.com page is not Google Search AI Mode (no udm=50 or /aimode): " + p.path + q};
    }
    return {error: CODES.UNSUPPORTED_HOST, detail: "host not supported: " + p.host};
  }

  function findContainer(doc, contract) {
    for (var i = 0; i < contract.containers.length; i++) {
      var el = doc.querySelector(contract.containers[i]);
      if (el) return {el: el, selector: contract.containers[i]};
    }
    return null;
  }

  function findTurns(doc, contract) {
    var list = all(doc, contract.turns);
    // Keep only top-level turns (drop a turn nested inside another turn).
    list = list.filter(function (el) {
      var p = el.parentElement;
      while (p) { if (list.indexOf(p) >= 0) return false; p = p.parentElement; }
      return true;
    });
    if (contract.turnTags) list = list.filter(function (el) { return contract.turnTags.indexOf(tag(el)) >= 0; });
    return list;
  }

  /* Counter shown by the page, if any: data-xae-expected-turns on a container, else null. */
  function pageExpectedCount(doc, contract) {
    var c = findContainer(doc, contract);
    var scopes = c ? [c.el, doc.documentElement || doc] : [doc.documentElement || doc];
    for (var i = 0; i < scopes.length; i++) {
      var s = scopes[i];
      var v = s && attr(s, "data-xae-expected-turns");
      if (v && /^\d+$/.test(v)) return parseInt(v, 10);
    }
    return null;
  }

  function isCollapsed(el) {
    if (!el) return false;
    if (el.hasAttribute && (el.hasAttribute("hidden") || attr(el, "aria-hidden") === "true")) return true;
    if (el.querySelector && el.querySelector('[data-collapsed="true"]')) return true;
    return false;
  }

  /* Check the contract against a document. Returns:
     {ok, status, selector_version, source, container_selector, turns: [elements], roles: [...],
      expected_turns, exceptions: [{turn_index, code, detail}]} */
  function checkDocument(doc, contract) {
    var out = {ok: false, status: "selector_failed", selector_version: contract.version, source: contract.source,
      container_selector: "", turns: [], roles: [], expected_turns: 0, captured_turns: 0, exceptions: []};
    function exc(i, code, detail) { out.exceptions.push({turn_index: i, code: code, detail: detail}); }
    var container = findContainer(doc, contract);
    var turns = findTurns(doc, contract);
    if (!container && !turns.length) {
      exc(-1, CODES.SELECTOR_MISMATCH, "none of the " + contract.version + " container selectors matched (" + contract.containers.join(", ") + ") and no turn elements matched (" + contract.turns + ")");
      return out;
    }
    out.container_selector = container ? container.selector : "(none; turns found outside listed containers)";
    if (!turns.length) {
      var bodyText = textOf(doc.body).replace(/\s+/g, " ").trim();
      if (!bodyText) { out.status = "empty_capture"; exc(-1, CODES.EMPTY_CAPTURE, "page body has no text"); }
      else exc(-1, CODES.SELECTOR_MISMATCH, "container " + out.container_selector + " found but no turn elements matched " + contract.version + " selector (" + contract.turns + "); not falling back to prose scraping");
      return out;
    }
    out.turns = turns;
    out.captured_turns = turns.length;
    var bad = 0;
    turns.forEach(function (el, i) {
      var role = contract.roleOf(el);
      out.roles.push(role);
      var empty = !textOf(el).replace(/\s+/g, " ").trim() && !(el.querySelector && el.querySelector("img, picture, video, canvas"));
      if (isCollapsed(el)) { bad++; exc(i, CODES.COLLAPSED_NODE, "turn " + (i + 1) + " is still collapsed or hidden after the expand pass"); }
      else if (empty) { bad++; exc(i, CODES.COLLAPSED_NODE, "turn " + (i + 1) + " has no text or image content (possibly not rendered yet)"); }
    });
    var userAi = out.roles.filter(function (r) { return r === "user" || r === "ai"; }).length;
    if (contract.version === "chatgpt-v1" && userAi === 0) {
      exc(-1, CODES.SELECTOR_MISMATCH, "elements with data-message-author-role found but none has role user or assistant");
      return out;
    }
    var pageExpected = pageExpectedCount(doc, contract);
    out.expected_turns = pageExpected !== null ? pageExpected : turns.length;
    if (pageExpected !== null && pageExpected !== turns.length) {
      exc(-1, CODES.TURN_COUNT_MISMATCH, "page reports " + pageExpected + " turns, captured " + turns.length);
    }
    if (out.exceptions.length) {
      out.status = "partial_mismatch";
      return out;
    }
    out.ok = true;
    out.status = "ok";
    return out;
  }

  return {
    VERSION: VERSION,
    CODES: CODES,
    CONTRACTS: CONTRACTS,
    contractForUrl: contractForUrl,
    findContainer: findContainer,
    findTurns: findTurns,
    checkDocument: checkDocument,
    isCollapsed: isCollapsed
  };
});
