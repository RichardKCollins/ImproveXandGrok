/* content.js - capture function injected into the active tab by the popup (chrome.scripting.executeScript).
   XAE Lossless Capture & Converter, version 1.0.0.
   Load order in the tab: selectors.js, checkin.js, content.js. The popup then calls
   XAEContent.capture() and receives its Promise result.
   Steps:
     1. Pick the versioned host selector contract from the tab URL (loud UNSUPPORTED_HOST otherwise).
     2. Run an explicit scroll/expand pass: scroll the conversation from top to bottom in steps so
        lazy or virtualized turns render, click expand buttons named by the contract, then wait for the DOM to settle.
     3. Check the contract: container, turn elements, roles, collapsed nodes, turn counts.
        Any mismatch is returned as structured exception rows and a non-ok status. No prose fallback.
     4. Clone the document, scrub secrets and scripts from the clone (never touching the live page
        and never reading document.cookie), and return the sanitized raw_dom.html plus metadata.
   No eval, no new Function, no remote code. License: MIT. Richard Collins, The Internet Foundation. */
(function (root) {
"use strict";
  var S = root.XAESelectors, C = root.XAECheckin;

  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function scrollTargets(doc, contract) {
    var out = [];
    contract.scrollers.forEach(function (sel) {
      Array.prototype.slice.call(doc.querySelectorAll(sel)).forEach(function (el) {
        if (el.scrollHeight > el.clientHeight + 4 && out.indexOf(el) < 0) out.push(el);
      });
    });
    var se = doc.scrollingElement || doc.documentElement;
    if (se && out.indexOf(se) < 0) out.push(se);
    return out;
  }

  function clickExpanders(doc, contract) {
    var clicked = 0;
    contract.expand.forEach(function (sel) {
      Array.prototype.slice.call(doc.querySelectorAll(sel)).forEach(function (b) {
        // Only expand controls inside or next to conversation turns; never submit or navigation buttons.
        var label = ((b.getAttribute && (b.getAttribute("aria-label") || "")) + " " + (b.textContent || "")).toLowerCase();
        var inTurn = false, p = b.parentElement;
        while (p) {
          if (contract.turnTags && contract.turnTags.indexOf(String(p.tagName).toLowerCase()) >= 0) { inTurn = true; break; }
          if (p.matches && safeMatches(p, contract.turns)) { inTurn = true; break; }
          p = p.parentElement;
        }
        if (!inTurn && !/show more|expand|see more|read more|more/.test(label)) return;
        if (b.getAttribute && b.getAttribute("aria-expanded") === "true") return;
        try { b.click(); clicked++; } catch (e) { /* recorded by the collapsed-node check afterwards */ }
      });
    });
    return clicked;
  }
  function safeMatches(el, sel) { try { return el.matches(sel); } catch (e) { return false; } }

  async function expandPass(doc, contract, opts) {
    opts = opts || {};
    var stepWait = opts.stepWaitMs === undefined ? 250 : opts.stepWaitMs;
    var settle = opts.settleMs === undefined ? 800 : opts.settleMs;
    var targets = scrollTargets(doc, contract);
    var saved = targets.map(function (t) { return t.scrollTop; });
    var clicked = 0, steps = 0;
    for (var ti = 0; ti < targets.length; ti++) {
      var t = targets[ti];
      t.scrollTop = 0;
      await sleep(stepWait);
      var guard = 0;
      while (t.scrollTop + t.clientHeight < t.scrollHeight - 4 && guard < 200) {
        t.scrollTop = t.scrollTop + Math.max(200, Math.floor(t.clientHeight * 0.8));
        steps++; guard++;
        await sleep(stepWait);
        clicked += clickExpanders(doc, contract);
      }
    }
    clicked += clickExpanders(doc, contract);
    await sleep(settle);
    targets.forEach(function (t, i) { t.scrollTop = saved[i]; });
    return {scroll_steps: steps, expand_clicks: clicked, scroll_targets: targets.length};
  }

  function serializeClone(doc) {
    var clone = doc.documentElement.cloneNode(true);
    var dt = doc.doctype ? "<!DOCTYPE " + doc.doctype.name + ">\n" : "<!DOCTYPE html>\n";
    return dt + clone.outerHTML + "\n";
  }

  async function capture(opts) {
    opts = opts || {};
    var doc = opts.document || document;
    var url = opts.url || location.href;
    var result = {url: C.scrubUrl(url), host: "", selector_version: "", source: "", status: "selector_failed",
      expected_turns: 0, captured_turns: 0, container_selector: "", exceptions: [], raw_dom_html: "", pass: null};
    if (!S || !C) {
      result.exceptions.push({turn_index: -1, code: "SELECTOR_MISMATCH", detail: "selectors.js or checkin.js was not loaded in the tab"});
      return result;
    }
    var pick = S.contractForUrl(url);
    try { result.host = new URL(url).hostname; } catch (e) { result.host = ""; }
    if (pick.error) {
      result.exceptions.push({turn_index: -1, code: pick.error, detail: pick.detail});
      result.status = "selector_failed";
      result.raw_dom_html = C.scrubHtml(serializeClone(doc)).html;
      return result;
    }
    var contract = pick.contract;
    result.selector_version = contract.version;
    result.source = contract.source;
    if (!opts.skipPass) {
      try { result.pass = await expandPass(doc, contract, opts); }
      catch (e) { result.exceptions.push({turn_index: -1, code: "EXPAND_PASS_ERROR", detail: String(e && e.message ? e.message : e)}); }
    }
    var chk = S.checkDocument(doc, contract);
    result.status = chk.status;
    result.expected_turns = chk.expected_turns;
    result.captured_turns = chk.captured_turns;
    result.container_selector = chk.container_selector;
    chk.exceptions.forEach(function (x) { result.exceptions.push(x); });
    var scrub = C.scrubHtml(serializeClone(doc));
    result.raw_dom_html = scrub.html;
    scrub.removed.forEach(function (x) { result.exceptions.push({turn_index: -1, code: x.code, detail: x.detail}); });
    if (!result.raw_dom_html.trim()) {
      result.status = "empty_capture";
      result.exceptions.push({turn_index: -1, code: "EMPTY_CAPTURE", detail: "serialized DOM is empty"});
    }
    return result;
  }

  root.XAEContent = {capture: capture, expandPass: expandPass};
})(typeof globalThis !== "undefined" ? globalThis : this);
