// Capture_Con_SDR_WifiRadio_GPT_V5.js
// ChatGPT conversation capture, version V5.2. MIT License (see end of file).
// Written by Grok Bot for Richard Collins, The Internet Foundation, Dec 31, 2026.
// Builds on Capture_Con_SDR_WifiRadio_GPT_V4.js written by ChatGPT (OpenAI GPT)
// with Richard Collins. V5 keeps V4's clean "messages" list unchanged so the
// two versions can be compared directly, and adds what V4 left out.
//
// HOW TO RUN
//   Open the conversation at https://chatgpt.com/c/<conversation id>, press F12,
//   open the Console tab, type "allow pasting" if Chrome asks, paste this whole
//   file, and press Enter. Each run downloads exactly one ZIP archive. If Chrome asks
//   where to save files, there is one Save window. Otherwise it goes to the
//   browser's download folder. Nothing is sent
//   anywhere except to chatgpt.com, to read this conversation and its files.
//
// WHAT IT SAVES (PREFIX is "ChatGPT_" plus the conversation title, made safe for
//   file names, or PREFIX_OVERRIDE if that is set; <utc> is like 20270101T001704.727Z)
//   Example: ChatGPT_Benefits_of_Closed_Systems_Capture_<utc>_<id>.zip
//   One uncompressed ZIP archive: PREFIX_Capture_<utc>_<id>.zip
//   The whole ZIP contains private material (the original and attachments).
//   Keep the whole ZIP on your own computer; publish only after reviewing it.
//   It contains:
//   1. PREFIX_Conversation_<utc>_<id>.json
//        The public record. Same name pattern and same "messages" as V4:
//        the visible user and assistant turns on the current branch.
//        Added: branches (every visible turn on every branch, with parent and
//        children), research_provenance (citations, source URLs, content
//        references, search results, tool calls and their results, as found),
//        attachments (each referenced file with name, id, size, type, SHA-256
//        and status), counts (everything captured or excluded, with reasons),
//        and the SHA-256 and byte size of the private original.
//   2. PRIVATE_do_not_publish/PREFIX_Conversation_PRIVATE_original_<utc>_<id>.json
//        The server response exactly as received, byte for byte. PRIVATE:
//        keep it on your own computer. It may hold internal or private
//        information, so do not publish it.
//   3. files/PREFIX_File_<utc>_<id>_<file id>_<original name>
//        One file for each referenced attachment, image or generated file.
//   4. PREFIX_Manifest_<utc>_<id>.tsv
//        A tab-separated list of every file saved, with bytes, SHA-256, kind
//        and status.
//   The Console prints one line when file fetching starts and one when the ZIP
//   download starts, plus errors or a notice that another capture is running.
//   Each file has 60 seconds; a file that fails is recorded in the manifest.
//
// WHAT IT KEEPS AS VISIBLE TURNS (exactly V4's rule)
//   A node is a visible turn when its author is "user" or "assistant", its
//   channel is empty, "final" or "commentary", its recipient is empty or "all",
//   it is not marked hidden, visually hidden, system, internal or redacted,
//   and its content type is "text" or "multimodal_text".
//
// WHAT IT LEAVES OUT OF THE PUBLIC RECORD, AND WHY (each one is counted)
//   - no_message: the root node, which holds no message.
//   - reasoning_thoughts: ChatGPT's internal thinking notes. They are model
//     internals, not part of the public conversation, and stay in the private
//     original.
//   - reasoning_recap: the short "Worked for ..." or "Stopped thinking" notes.
//     They are kept in research_provenance as documented steps, not as turns.
//   - tool_call_or_result: tool messages. Kept in research_provenance.
//   - hidden, visually_hidden, system_message, internal, redacted: messages
//     ChatGPT marks as not shown to the reader.
//   - sent_to_tool, other_channel, other_content_type: anything else that V4's
//     rule does not count as a visible turn.
//   Nothing is dropped without a count.
//
// The processing is a separate pure function, processConversation(), so it can
// be tested offline in Node. In a browser page on chatgpt.com the script runs
// the capture; in Node it only defines the functions.

(function () {
  "use strict";

  const inBrowserPage = typeof window !== "undefined" && typeof document !== "undefined" &&
    typeof location !== "undefined" && location.protocol !== "file:";
  if (inBrowserPage) {
    if (globalThis.ChatGPTCaptureRunning) {
      console.log("Already running; not started again.");
      return;
    }
    const state = globalThis.ChatGPTCaptureState;
    if (state && state !== "finished" && state !== "failed") {
      console.log("Previous capture has not finished; not started again.");
      return;
    }
  }

  // V5.2: file names start with "ChatGPT_" and the conversation's own title.
  // To use a project name instead, put it here, for example: const PREFIX_OVERRIDE = "WifiRadio";
  const PREFIX_OVERRIDE = "";
  const VERSION = "V5.2";
  const ORIGIN = "https://chatgpt.com";

  // ---------- small helpers ----------

  function clone(o) {
    return o === undefined ? undefined : JSON.parse(JSON.stringify(o));
  }

  async function sha256Hex(bytes) {
    const h = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(h)).map(b => b.toString(16).padStart(2, "0")).join("");
  }

  function tsvCell(v) {
    if (v === null || v === undefined) return "";
    return String(v).replace(/[\t\r\n]/g, " ");
  }

  // Make a file name safe for Windows, macOS and Linux, keeping letters of any language.
  function safeName(name, max) {
    let s = String(name || "").replace(/[\\\/:*?"<>|\u0000-\u001f]/g, "_").replace(/\s+/g, " ").trim();
    s = s.replace(/^\.+/, "_");
    if (s.length > (max || 120)) {
      const dot = s.lastIndexOf(".");
      const ext = dot > 0 && s.length - dot <= 12 ? s.slice(dot) : "";
      s = s.slice(0, (max || 120) - ext.length) + ext;
    }
    return s;
  }

  // Title made safe for file names: letters and digits of any language are kept,
  // spaces and hyphens become "_", other punctuation and symbols (including emoji)
  // are removed, repeated "_" are collapsed, and the result is at most 60 characters.
  function titleForFileName(title) {
    let s = typeof title === "string" ? title.normalize("NFC") : "";
    s = s.replace(/[\s\-‐-―]+/gu, "_");
    s = s.replace(/[^\p{L}\p{N}\p{M}_]/gu, "");
    s = s.replace(/_+/g, "_").replace(/^_+|_+$/g, "");
    s = Array.from(s).slice(0, 60).join("").replace(/_+$/g, "");
    return s || "Untitled";
  }

  // Returns { prefix, source }. The override is made safe the same way.
  function prefixFor(title, override) {
    if (typeof override === "string" && override.trim()) {
      const o = titleForFileName(override);
      if (o !== "Untitled" || /^[\s_\-]*untitled[\s_\-]*$/i.test(override)) return { prefix: o, source: "PREFIX_OVERRIDE" };
    }
    return { prefix: "ChatGPT_" + titleForFileName(title), source: "title" };
  }

  function fileIdFromPointer(p) {
    if (typeof p !== "string") return null;
    const m = /^(?:sediment|file-service):\/\/(.+)$/.exec(p);
    // Shared copies add ?shared_conversation_id=...; the id is the part before ? or #.
    return m ? m[1].split(/[?#]/)[0] : null;
  }

  // ---------- V4's rule for a visible turn ----------

  function isVisibleTurn(m) {
    if (!m) return false;
    const role = m.author && m.author.role, meta = m.metadata || {};
    return ["user", "assistant"].includes(role) &&
      (!m.channel || ["final", "commentary"].includes(m.channel)) &&
      (!m.recipient || m.recipient === "all") &&
      !meta.is_visually_hidden_from_conversation && !meta.is_hidden &&
      !meta.is_user_system_message && !meta.is_system_message &&
      !meta.is_internal && !meta.is_redacted &&
      !!m.content && ["text", "multimodal_text"].includes(m.content.content_type);
  }

  // One message record in exactly V4's shape and key order.
  function v4Record(node, m) {
    const meta = m.metadata || {};
    return {
      id: m.id || node, node_id: node, role: m.author.role, created_unix: m.create_time ?? null,
      updated_unix: m.update_time ?? null, model: meta.model_slug ?? null,
      parts: (m.content.parts || []).map(p => typeof p === "string" ? p : ({
        content_type: p?.content_type ?? null, asset_pointer: p?.asset_pointer ?? null,
        text: p?.text ?? null, width: p?.width ?? null, height: p?.height ?? null,
        size_bytes: p?.size_bytes ?? null
      })),
      attachments: (meta.attachments || []).map(f => ({
        id: f.id, name: f.name, mime_type: f.mime_type ?? f.mimeType,
        size_bytes: f.size_bytes ?? f.size
      }))
    };
  }

  // Why a node is not a visible turn. Only called when isVisibleTurn() is false.
  function exclusionReason(m) {
    if (!m) return "no_message";
    const role = m.author && m.author.role, meta = m.metadata || {};
    const ct = m.content && m.content.content_type;
    if (meta.is_redacted) return "redacted";
    if (meta.is_internal) return "internal";
    if (meta.is_user_system_message || meta.is_system_message || role === "system") return "system_message";
    if (meta.is_hidden) return "hidden";
    if (role === "tool") return "tool_call_or_result";
    if (ct === "thoughts") return "reasoning_thoughts";
    if (ct === "reasoning_recap") return "reasoning_recap";
    if (meta.is_visually_hidden_from_conversation) return "visually_hidden";
    if (m.recipient && m.recipient !== "all") return "sent_to_tool";
    if (m.channel && !["final", "commentary"].includes(m.channel)) return "other_channel";
    if (!["user", "assistant"].includes(role)) return "other_role";
    return "other_content_type";
  }

  // ---------- tree ----------

  // Children of a node, in the order the server lists them, plus any node that
  // names this node as parent but is missing from its children list.
  function childrenOf(mapping, id) {
    const listed = Array.isArray(mapping[id].children) ? mapping[id].children.filter(c => mapping[c]) : [];
    return listed;
  }

  function buildTree(mapping) {
    const ids = Object.keys(mapping);
    const kids = {};
    for (const id of ids) kids[id] = childrenOf(mapping, id).slice();
    for (const id of ids) {
      const p = mapping[id].parent;
      if (p && mapping[p] && !kids[p].includes(id)) kids[p].push(id);
    }
    const roots = ids.filter(id => !mapping[id].parent || !mapping[id].parent || !mapping[mapping[id].parent]);
    // Depth-first order from the roots, so branches stay together.
    const order = [], seen = new Set();
    const stack = roots.slice().reverse();
    while (stack.length) {
      const id = stack.pop();
      if (seen.has(id)) continue;
      seen.add(id);
      order.push(id);
      const c = kids[id];
      for (let i = c.length - 1; i >= 0; i--) stack.push(c[i]);
    }
    const unreachable = ids.filter(id => !seen.has(id));
    return { kids, roots, order, unreachable };
  }

  // ---------- referenced files ----------

  const SANDBOX = /\]\(sandbox:(\/mnt\/data\/[^\s)"'<>\\]+)\)/g;

  function collectFiles(mapping, order) {
    const files = new Map(); // key -> record
    function add(key, info, source, nodeId) {
      let f = files.get(key);
      if (!f) {
        f = {
          key, file_id: key.startsWith("sandbox:") ? null : key, name: null, mime_type: null,
          size_bytes: null, width: null, height: null, sources: [], node_ids: [], sandbox_path: null
        };
        files.set(key, f);
      }
      if (!f.name && info && info.name) f.name = info.name;
      if (!f.mime_type && info && (info.mime_type || info.mimeType)) f.mime_type = info.mime_type || info.mimeType;
      if (f.size_bytes === null && info) {
        if (typeof info.size_bytes === "number") f.size_bytes = info.size_bytes;
        else if (typeof info.size === "number") f.size_bytes = info.size;
      }
      if (f.width === null && info && typeof info.width === "number") f.width = info.width;
      if (f.height === null && info && typeof info.height === "number") f.height = info.height;
      if (!f.sources.includes(source)) f.sources.push(source);
      if (nodeId && !f.node_ids.includes(nodeId)) f.node_ids.push(nodeId);
      return f;
    }
    function walkPointers(o, nodeId, where) {
      if (!o || typeof o !== "object") return;
      if (Array.isArray(o)) { for (const v of o) walkPointers(v, nodeId, where); return; }
      if (typeof o.asset_pointer === "string") {
        const id = fileIdFromPointer(o.asset_pointer);
        if (id) add(id, o, where, nodeId);
      }
      for (const k of Object.keys(o)) if (o[k] && typeof o[k] === "object") walkPointers(o[k], nodeId, where);
    }
    for (const nodeId of order) {
      const m = mapping[nodeId].message;
      if (!m) continue;
      const md = m.metadata || {};
      for (const a of md.attachments || []) if (a && a.id) add(a.id, a, "metadata.attachments", nodeId);
      for (const p of (m.content && m.content.parts) || []) {
        if (p && typeof p === "object" && typeof p.asset_pointer === "string") {
          const id = fileIdFromPointer(p.asset_pointer);
          if (id) add(id, p, "content.parts asset_pointer", nodeId);
        }
      }
      for (const cr of md.content_references || []) {
        if (cr && cr.type === "file" && typeof cr.id === "string" && /^file[-_]/.test(cr.id))
          add(cr.id, cr, "metadata.content_references file", nodeId);
      }
      // Tool screenshots and any other pointers in metadata.
      const mdCopy = Object.assign({}, md);
      delete mdCopy.attachments;
      delete mdCopy.content_references;
      walkPointers(mdCopy, nodeId, "metadata asset_pointer");
      // Generated files linked as [name](sandbox:/mnt/data/name) in assistant text.
      if (m.author && m.author.role === "assistant") {
        for (const p of (m.content && m.content.parts) || []) {
          if (typeof p !== "string") continue;
          for (const mm of p.matchAll(SANDBOX)) {
            let path = mm[1];
            try { path = decodeURIComponent(path); } catch (e) { /* keep as found */ }
            const name = path.split("/").pop();
            // If a file with this name already has an id, it is the same file.
            let known = null;
            for (const f of files.values()) if (f.file_id && f.name === name) { known = f; break; }
            if (known) { if (!known.sources.includes("sandbox link")) known.sources.push("sandbox link"); if (!known.node_ids.includes(nodeId)) known.node_ids.push(nodeId); continue; }
            const f = add("sandbox:" + nodeId + ":" + path, { name }, "sandbox link", nodeId);
            f.sandbox_path = path;
            f.sandbox_message_id = m.id || nodeId;
          }
        }
      }
    }
    return Array.from(files.values());
  }

  // ---------- research provenance ----------

  function collectProvenance(mapping, tree, currentSet, visibleSet, linkTurn) {
    const items = [];
    const base = (nodeId) => {
      const n = mapping[nodeId], m = n.message || {};
      return {
        node_id: nodeId, message_id: m.id || nodeId, parent_id: n.parent ?? null,
        children: tree.kids[nodeId].slice(), on_current_branch: currentSet.has(nodeId),
        linked_turn_node_id: linkTurn(nodeId).id, linked_turn_relation: linkTurn(nodeId).relation
      };
    };
    for (const nodeId of tree.order) {
      const m = mapping[nodeId].message;
      if (!m) continue;
      const md = m.metadata || {};
      const role = m.author && m.author.role;
      // Tool calls and tool results, carried as found.
      if (role === "tool" || (m.recipient && m.recipient !== "all")) {
        const it = Object.assign({ kind: role === "tool" ? "tool_result" : "tool_call" }, base(nodeId));
        it.role = role ?? null;
        it.author_name = (m.author && m.author.name) ?? null;
        it.recipient = m.recipient ?? null;
        it.channel = m.channel ?? null;
        it.content = clone(m.content) ?? null;
        const keep = {};
        for (const k of ["invoked_resource", "flora_browser_screenshots", "command", "status", "finish_details", "search_queries", "tool_icons"])
          if (k in md) keep[k] = clone(md[k]);
        it.metadata = keep;
        items.push(it);
      }
      if (Array.isArray(md.citations) && md.citations.length) {
        items.push(Object.assign({ kind: "citations" }, base(nodeId), { citations: clone(md.citations) }));
      }
      if (Array.isArray(md.content_references)) {
        md.content_references.forEach((cr, i) => {
          items.push(Object.assign({ kind: "content_reference", index: i, reference_type: cr && cr.type !== undefined ? cr.type : null },
            base(nodeId), { content_reference: clone(cr) }));
        });
      }
      if (Array.isArray(md.search_result_groups)) {
        md.search_result_groups.forEach((g, i) => {
          items.push(Object.assign({ kind: "search_result_group", index: i }, base(nodeId), { search_result_group: clone(g) }));
        });
      }
      if (Array.isArray(md.safe_urls) && md.safe_urls.length) {
        items.push(Object.assign({ kind: "safe_urls" }, base(nodeId), { safe_urls: clone(md.safe_urls) }));
      }
      if (m.content && m.content.content_type === "reasoning_recap") {
        items.push(Object.assign({ kind: "reasoning_recap" }, base(nodeId), {
          content: m.content.content ?? null,
          reasoning_status: md.reasoning_status ?? null,
          finished_duration_sec: md.finished_duration_sec ?? null
        }));
      }
    }
    return items;
  }

  // ---------- pure processing ----------

  // data: the parsed /backend-api/conversation/<id> response.
  // Returns the public record without download results; fillDownloadResults() adds those.
  function processConversation(data, options) {
    const opt = options || {};
    if (!data || !data.mapping || !data.current_node) throw new Error("Unexpected conversation format.");
    const mapping = data.mapping;
    if (!mapping[data.current_node]) throw new Error("Broken conversation chain.");
    const tree = buildTree(mapping);

    // Current branch: from the latest node back to the root, exactly as V4 walks it.
    const currentChain = [], currentSet = new Set();
    let node = data.current_node;
    while (node) {
      if (currentSet.has(node) || !mapping[node]) throw new Error("Broken conversation chain.");
      currentSet.add(node);
      currentChain.push(node);
      node = mapping[node].parent;
    }
    const messages = [];
    for (const n of currentChain) {
      const m = mapping[n].message;
      if (isVisibleTurn(m)) messages.push(v4Record(n, m));
    }
    messages.reverse();
    if (!messages.length) throw new Error("No public conversation messages found.");

    // Every node: classify once.
    const visibleSet = new Set();
    const excluded = {};
    const nodeIndex = [];
    let excludedTotal = 0;
    const allIds = tree.order.concat(tree.unreachable);
    for (const id of allIds) {
      const n = mapping[id], m = n.message;
      let cls;
      if (isVisibleTurn(m)) { cls = "visible_turn"; visibleSet.add(id); }
      else { cls = exclusionReason(m); excluded[cls] = (excluded[cls] || 0) + 1; excludedTotal++; }
      nodeIndex.push({
        node_id: id, parent_id: n.parent ?? null, children: tree.kids[id].slice(),
        on_current_branch: currentSet.has(id), classification: cls,
        role: m && m.author ? (m.author.role ?? null) : null,
        content_type: m && m.content ? (m.content.content_type ?? null) : null
      });
    }

    // Link a node to the turn it belongs to: itself if visible; otherwise the
    // nearest visible turn below it (the reply that follows), otherwise the
    // nearest visible turn above it.
    const linkCache = new Map();
    function linkTurn(id) {
      if (linkCache.has(id)) return linkCache.get(id);
      let r;
      if (visibleSet.has(id)) r = { id, relation: "self" };
      else {
        r = null;
        const stack = tree.kids[id].slice().reverse();
        const seen = new Set();
        while (stack.length && !r) {
          const x = stack.pop();
          if (seen.has(x)) continue;
          seen.add(x);
          if (visibleSet.has(x)) { r = { id: x, relation: "following_turn" }; break; }
          const c = tree.kids[x];
          for (let i = c.length - 1; i >= 0; i--) stack.push(c[i]);
        }
        let p = mapping[id].parent;
        while (!r && p && mapping[p]) {
          if (visibleSet.has(p)) r = { id: p, relation: "preceding_turn" };
          p = mapping[p].parent;
        }
        if (!r) r = { id: null, relation: "none" };
      }
      linkCache.set(id, r);
      return r;
    }

    // Branches: every visible turn on every branch, in tree order.
    const branchTurns = [];
    for (const id of allIds) {
      if (!visibleSet.has(id)) continue;
      const n = mapping[id];
      branchTurns.push(Object.assign(v4Record(id, n.message), {
        parent_id: n.parent ?? null, children: tree.kids[id].slice(), on_current_branch: currentSet.has(id)
      }));
    }
    const leaves = allIds.filter(id => tree.kids[id].length === 0);
    const branchPoints = allIds.filter(id => tree.kids[id].length > 1);
    const branches = leaves.map((leaf, i) => {
      const path = [];
      let x = leaf; const seen = new Set();
      while (x && mapping[x] && !seen.has(x)) { seen.add(x); path.push(x); x = mapping[x].parent; }
      const vis = path.filter(p => visibleSet.has(p));
      let bp = mapping[leaf].parent;
      while (bp && mapping[bp] && tree.kids[bp].length < 2) bp = mapping[bp].parent;
      return {
        branch: i + 1, leaf_node_id: leaf, is_current_branch: leaf === data.current_node || currentSet.has(leaf),
        branch_point_node_id: bp && mapping[bp] ? bp : null,
        nodes_on_path: path.length, visible_turns_on_path: vis.length,
        leaf_classification: nodeIndex.find(r => r.node_id === leaf).classification
      };
    });

    const research = collectProvenance(mapping, tree, currentSet, visibleSet, linkTurn);
    const provByKind = {};
    for (const it of research) provByKind[it.kind] = (provByKind[it.kind] || 0) + 1;
    let searchEntries = 0, searchEntriesWithUrl = 0;
    for (const it of research) if (it.kind === "search_result_group")
      for (const e of (it.search_result_group && it.search_result_group.entries) || []) { searchEntries++; if (e && e.url) searchEntriesWithUrl++; }

    const files = collectFiles(mapping, allIds);
    for (const f of files) f.on_current_branch = f.node_ids.some(n => currentSet.has(n));

    const offBranchVisible = branchTurns.filter(t => !t.on_current_branch).length;
    const counts = {
      nodes_total: allIds.length,
      nodes_visible_turns: visibleSet.size,
      nodes_excluded: excludedTotal,
      nodes_accounted: visibleSet.size + excludedTotal,
      excluded_by_reason: excluded,
      visible_turns_current_branch: messages.length,
      visible_turns_current_branch_user: messages.filter(m => m.role === "user").length,
      visible_turns_current_branch_assistant: messages.filter(m => m.role === "assistant").length,
      visible_turns_all_branches: branchTurns.length,
      visible_turns_off_current_branch: offBranchVisible,
      branches_leaf_nodes: leaves.length,
      branch_points: branchPoints.length,
      side_branches_off_current: leaves.filter(l => !currentSet.has(l)).length,
      unreachable_nodes: tree.unreachable.length,
      research_provenance_items: research.length,
      research_provenance_by_kind: provByKind,
      search_result_entries: searchEntries,
      search_result_entries_with_url: searchEntriesWithUrl,
      attachments_referenced: files.length,
      attachments_saved: null,
      attachments_failed: null,
      attachments_not_attempted: null
    };

    const id = opt.conversation_id || data.conversation_id || null;
    return {
      provenance: {
        project: opt.prefix || null, prefix: opt.prefix || null, prefix_source: opt.prefix_source || null, capture_version: VERSION, captured_utc: opt.captured_utc || null,
        source_url: opt.source_url || null, conversation_id: id,
        title: data.title ?? opt.document_title ?? null, created_unix: data.create_time ?? null,
        updated_unix: data.update_time ?? null, current_node: data.current_node,
        scope: "Public user and assistant messages on the current branch (messages, same as V4); " +
          "all visible turns on every branch (branches); citations, source URLs, content references, " +
          "search results, tool calls and results, and reasoning recaps as found (research_provenance); " +
          "referenced files saved separately (attachments). The raw server response is saved only as a private local original.",
        message_count: messages.length,
        user_messages: messages.filter(m => m.role === "user").length,
        assistant_messages: messages.filter(m => m.role === "assistant").length,
        private_original: null
      },
      messages,
      branches: {
        note: "A branch is a path from the root to a leaf node. Side branches here can be stopped replies.",
        list: branches,
        turns: branchTurns,
        nodes: nodeIndex
      },
      research_provenance: research,
      attachments: files.map(f => Object.assign({}, f, {
        saved_name: null, saved_bytes: null, sha256: null, downloaded_mime_type: null,
        status: "not_attempted", http_status: null, note: ""
      })),
      counts
    };
  }

  // ---------- file fetching (browser or test) ----------

  const FETCH_TIMEOUT_MS = 60000;

  // One request, including reading its body, with a time limit.
  // The race also ends the wait if a fetch does not honor the abort signal.
  async function timed(work, timeoutMs) {
    const controller = new AbortController();
    let timer;
    const timeout = new Promise((resolve, reject) => {
      timer = setTimeout(() => {
        const e = new Error("Timed out after " + (timeoutMs / 1000) + " s");
        e.name = "TimeoutError";
        controller.abort();
        reject(e);
      }, timeoutMs);
    });
    try {
      return await Promise.race([work(controller.signal), timeout]);
    } finally {
      clearTimeout(timer);
    }
  }

  // deps: { fetch, token, conversationId, origin, timeoutMs }
  // Each referenced file is tried once through a fixed list of addresses.
  // The whole file, including reading its bytes, has one 60 s limit.
  // Returns { ok, bytes, mime, name, http_status, note }.
  async function fetchReferencedFile(f, deps) {
    const origin = deps.origin || ORIGIN;
    const auth = { Authorization: "Bearer " + deps.token };
    const attempts = [];
    const state = { lastStatus: null };
    const controller = new AbortController();
    const timeoutMs = deps.timeoutMs || FETCH_TIMEOUT_MS;
    let urls;
    if (f.file_id) {
      const q = "?conversation_id=" + encodeURIComponent(deps.conversationId) + "&inline=false";
      urls = [
        origin + "/backend-api/files/download/" + encodeURIComponent(f.file_id) + q,
        origin + "/backend-api/files/" + encodeURIComponent(f.file_id) + "/download"
      ];
    } else {
      urls = [origin + "/backend-api/conversation/" + encodeURIComponent(deps.conversationId) +
        "/interpreter/download?message_id=" + encodeURIComponent(f.sandbox_message_id) +
        "&sandbox_path=" + encodeURIComponent(f.sandbox_path)];
    }

    async function tryFixedList() {
      for (const u of urls) {
        if (controller.signal.aborted) break;
        try {
          const r = await deps.fetch(u, { headers: auth, credentials: "include", signal: controller.signal });
          state.lastStatus = r.status;
          if (!r.ok) { attempts.push(shortUrl(u, origin) + ": HTTP " + r.status); continue; }
          const ct = (r.headers && r.headers.get && r.headers.get("content-type")) || "";
          if (!f.file_id && !ct.includes("application/json")) {
            const bytes = new Uint8Array(await r.arrayBuffer());
            return { ok: true, bytes, mime: ct || null, name: null, http_status: r.status, note: shortUrl(u, origin) };
          }
          let meta;
          const body = await r.text();
          try { meta = JSON.parse(body); }
          catch (e) { attempts.push(shortUrl(u, origin) + ": reply was not JSON"); continue; }
          const link = meta && (meta.download_url || meta.url);
          if (!meta || meta.status === "error" || !link) {
            attempts.push(shortUrl(u, origin) + ": " + ((meta && (meta.error_message || meta.error_code)) || "no download_url"));
            continue;
          }
          const abs = new URL(link, origin);
          if (abs.protocol !== "https:" && abs.origin !== origin) {
            attempts.push("download_url: unsupported address");
            continue;
          }
          const sameOrigin = abs.origin === origin;
          if (controller.signal.aborted) break;
          // Signed storage URLs need no token. Never send the token to another host.
          const d = await deps.fetch(abs.href, sameOrigin ?
            { headers: auth, credentials: "include", signal: controller.signal } :
            { credentials: "omit", signal: controller.signal });
          if (!d.ok) { attempts.push("download_url: HTTP " + d.status); state.lastStatus = d.status; continue; }
          const bytes = new Uint8Array(await d.arrayBuffer());
          const mime = (d.headers && d.headers.get && d.headers.get("content-type")) || null;
          return { ok: true, bytes, mime, name: meta.file_name || null, http_status: d.status, note: shortUrl(u, origin) };
        } catch (e) {
          attempts.push(shortUrl(u, origin) + ": " + (e && e.message ? e.message : String(e)));
        }
      }
      return { ok: false, bytes: null, mime: null, name: null, http_status: state.lastStatus, note: attempts.join(" | ") };
    }

    let timer;
    const timeout = new Promise(resolve => {
      timer = setTimeout(() => {
        controller.abort();
        attempts.push("Timed out after " + (timeoutMs / 1000) + " s");
        resolve({ ok: false, bytes: null, mime: null, name: null, http_status: state.lastStatus, note: attempts.join(" | ") });
      }, timeoutMs);
    });
    try {
      return await Promise.race([tryFixedList(), timeout]);
    } finally {
      clearTimeout(timer);
    }
  }

  function shortUrl(u, origin) {
    return String(u).replace(origin, "").replace(/\?.*$/, "");
  }

  // ---------- manifest ----------

  const MANIFEST_COLUMNS = ["saved_name", "bytes", "sha256", "kind", "status", "file_id", "original_name", "http_status", "note"];

  function buildManifest(rows, info) {
    const lines = [
      "# chatgpt capture " + VERSION + " manifest",
      "# conversation_id\t" + tsvCell(info.conversation_id),
      "# captured_utc\t" + tsvCell(info.captured_utc),
      "# private_original\tkeep on your own computer; do not publish",
      "# files\t" + rows.length
    ];
    lines.push("# " + MANIFEST_COLUMNS.join("\t"));
    for (const r of rows) lines.push(MANIFEST_COLUMNS.map(c => tsvCell(r[c])).join("\t"));
    return lines.join("\n") + "\n";
  }

  // ---------- ZIP writer: STORE only, no compression ----------

  // Standard CRC-32, as used by the ZIP format.
  const CRC_TABLE = (() => {
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      table[i] = c >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  // entries: [{ path, bytes }] ; utc: ISO time used for every entry.
  // Returns a list of byte arrays to pass to new Blob(...), in ZIP order.
  function buildZipParts(entries, utc) {
    if (entries.length >= 65535) throw new Error("Too many files for one ZIP archive.");
    const date = new Date(utc);
    const dosTime = (date.getUTCHours() << 11) | (date.getUTCMinutes() << 5) | Math.floor(date.getUTCSeconds() / 2);
    const dosDate = ((date.getUTCFullYear() - 1980) << 9) | ((date.getUTCMonth() + 1) << 5) | date.getUTCDate();
    const parts = [], central = [], names = new Set();
    let offset = 0, centralSize = 0;

    for (const entry of entries) {
      const p = entry.path;
      if (!p || p.startsWith("/") || p.includes("\\") || p.split("/").some(s => s === "" || s === "." || s === ".."))
        throw new Error("Unsafe path inside ZIP archive.");
      if (names.has(p)) throw new Error("Duplicate path inside ZIP archive.");
      names.add(p);
      const name = new TextEncoder().encode(p);
      const bytes = entry.bytes;
      if (name.length > 65535 || bytes.length >= 0xFFFFFFFF || offset + 30 + name.length + bytes.length >= 0xFFFFFFFF)
        throw new Error("ZIP archive is too large (limit 4 GiB).");
      const crc = crc32(bytes);

      // Local file header, followed by the name and the unchanged file bytes.
      const local = new Uint8Array(30 + name.length);
      const l = new DataView(local.buffer);
      l.setUint32(0, 0x04034B50, true);
      l.setUint16(4, 20, true);          // version needed
      l.setUint16(6, 0x0800, true);      // UTF-8 file name
      l.setUint16(8, 0, true);           // 0 = stored, no compression
      l.setUint16(10, dosTime, true);
      l.setUint16(12, dosDate, true);
      l.setUint32(14, crc, true);
      l.setUint32(18, bytes.length, true);
      l.setUint32(22, bytes.length, true);
      l.setUint16(26, name.length, true);
      l.setUint16(28, 0, true);          // extra field length
      local.set(name, 30);
      parts.push(local, bytes);

      // Central directory record: tells ZIP readers where this entry starts.
      const dir = new Uint8Array(46 + name.length);
      const c = new DataView(dir.buffer);
      c.setUint32(0, 0x02014B50, true);
      c.setUint16(4, (3 << 8) | 20, true); // made by Unix, ZIP 2.0
      c.setUint16(6, 20, true);
      c.setUint16(8, 0x0800, true);
      c.setUint16(10, 0, true);
      c.setUint16(12, dosTime, true);
      c.setUint16(14, dosDate, true);
      c.setUint32(16, crc, true);
      c.setUint32(20, bytes.length, true);
      c.setUint32(24, bytes.length, true);
      c.setUint16(28, name.length, true);
      c.setUint16(30, 0, true);          // extra field length
      c.setUint16(32, 0, true);          // comment length
      c.setUint16(34, 0, true);          // disk number
      c.setUint16(36, 0, true);          // internal attributes
      c.setUint32(38, (0o100644 << 16) >>> 0, true);
      c.setUint32(42, offset, true);
      dir.set(name, 46);
      central.push(dir);
      centralSize += dir.length;
      offset += local.length + bytes.length;
    }
    if (offset + centralSize + 22 >= 0xFFFFFFFF) throw new Error("ZIP archive is too large (limit 4 GiB).");

    // End of central directory record.
    const end = new Uint8Array(22);
    const e = new DataView(end.buffer);
    e.setUint32(0, 0x06054B50, true);
    e.setUint16(4, 0, true);
    e.setUint16(6, 0, true);
    e.setUint16(8, entries.length, true);
    e.setUint16(10, entries.length, true);
    e.setUint32(12, centralSize, true);
    e.setUint32(16, offset, true);
    e.setUint16(20, 0, true);
    for (const dir of central) parts.push(dir);
    parts.push(end);
    return parts;
  }

  // ---------- browser capture ----------

  let downloadStarted = false;

  // The only browser download in this script.
  function saveBlob(blob, filename) {
    if (downloadStarted) throw new Error("This capture has already started its one download.");
    downloadStarted = true;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    if (a.remove) a.remove();
    // Keep the data available while Chrome may be showing a Save window.
    // Release the previous run's data now; release this run's data on the next run.
    const previous = globalThis.ChatGPTCaptureObjectURL;
    if (previous) URL.revokeObjectURL(previous);
    globalThis.ChatGPTCaptureObjectURL = a.href;
  }

  async function runCapture() {
    if (globalThis.ChatGPTCaptureRunning) {
      console.log("Already running; not started again.");
      return;
    }
    const previous = globalThis.ChatGPTCaptureState;
    if (previous && previous !== "finished" && previous !== "failed") {
      console.log("Previous capture has not finished; not started again.");
      return;
    }
    // Set the guard before any network request, so a second paste cannot overlap.
    globalThis.ChatGPTCaptureRunning = true;
    globalThis.ChatGPTCaptureState = "running";
    try {
      await captureToZip();
      globalThis.ChatGPTCaptureState = "finished";
    } catch (error) {
      globalThis.ChatGPTCaptureState = "failed";
      throw error;
    } finally {
      globalThis.ChatGPTCaptureRunning = false;
    }
  }

  async function captureToZip() {
    const id = location.pathname.match(/^\/c\/([^/]+)\/?$/)?.[1];
    if (location.hostname !== "chatgpt.com" || !id)
      throw new Error("Open the ChatGPT conversation first.");

    const accessToken = await timed(async signal => {
      const session = await fetch("/api/auth/session", { signal });
      if (!session.ok) throw new Error("Session HTTP " + session.status);
      const body = await session.json();
      return body.accessToken;
    }, FETCH_TIMEOUT_MS);
    if (!accessToken) throw new Error("No session token.");
    // Keep the response exactly as received.
    const rawBytes = await timed(async signal => {
      const response = await fetch("/backend-api/conversation/" + id,
        { headers: { Authorization: "Bearer " + accessToken }, signal });
      if (!response.ok) throw new Error("Conversation HTTP " + response.status);
      return new Uint8Array(await response.arrayBuffer());
    }, FETCH_TIMEOUT_MS);
    const rawText = new TextDecoder("utf-8", { fatal: false }).decode(rawBytes);
    const data = JSON.parse(rawText);

    const utc = new Date().toISOString();
    const stamp = utc.replace(/[-:]/g, "");
    const chosen = prefixFor(data.title ?? document.title, PREFIX_OVERRIDE);
    const PREFIX = chosen.prefix;
    const record = processConversation(data, {
      prefix: PREFIX, prefix_source: chosen.source, conversation_id: id, captured_utc: utc,
      source_url: location.origin + location.pathname, document_title: document.title
    });

    const manifestRows = [];
    const entries = [];

    // 1. Private original, byte for byte.
    const originalName = "PRIVATE_do_not_publish/" + PREFIX + "_Conversation_PRIVATE_original_" + stamp + "_" + id + ".json";
    const originalSha = await sha256Hex(rawBytes);
    entries.push({ path: originalName, bytes: rawBytes });
    manifestRows.push({ saved_name: originalName, bytes: rawBytes.length, sha256: originalSha,
      kind: "private_original", status: "saved", note: "PRIVATE: keep locally, do not publish" });
    record.provenance.private_original = {
      file_name: originalName, bytes: rawBytes.length, sha256: originalSha,
      note: "The server response exactly as received. Private and local; do not publish."
    };

    // 2. Referenced files: each distinct referenced file once, never more.
    const fileCount = record.attachments.length;
    console.log("Capture started: " + fileCount + " files to fetch");
    let saved = 0, failed = 0;
    const usedNames = new Set();
    for (let i = 0; i < fileCount; i++) {
      const f = record.attachments[i];
      let got;
      try {
        got = await fetchReferencedFile(f, { fetch: fetch.bind(globalThis), token: accessToken, conversationId: id, origin: location.origin });
      } catch (error) {
        got = { ok: false, http_status: null, note: error && error.message ? error.message : String(error) };
      }
      f.http_status = got.http_status;
      if (got.ok) {
        const original = f.name || got.name || (f.file_id || "generated");
        let base = PREFIX + "_File_" + stamp + "_" + id + "_" + safeName(f.file_id || ("sandbox_" + (f.sandbox_message_id || "")), 80) + "_" + safeName(original, 120);
        // Linux file names are limited to 255 bytes. Shorten unusually long names,
        // keeping the extension; the original name remains in the JSON and manifest.
        base = limitFileNameBytes(base, 255);
        let name = "files/" + base;
        for (let k = 2; usedNames.has(name); k++) {
          const suffix = "_" + k;
          name = "files/" + limitFileNameBytes(base, 255 - suffix.length) + suffix;
        }
        usedNames.add(name);
        const sha = await sha256Hex(got.bytes);
        entries.push({ path: name, bytes: got.bytes });
        f.saved_name = name; f.saved_bytes = got.bytes.length; f.sha256 = sha;
        f.downloaded_mime_type = got.mime;
        f.status = "saved";
        f.note = got.note;
        if (f.size_bytes !== null && f.size_bytes !== got.bytes.length)
          f.note += "; size differs from the conversation record (" + f.size_bytes + ")";
        saved++;
        manifestRows.push({ saved_name: name, bytes: got.bytes.length, sha256: sha, kind: "attachment",
          status: "saved", file_id: f.file_id || f.key, original_name: original, http_status: got.http_status, note: f.note });
      } else {
        f.status = "failed";
        f.note = got.note;
        failed++;
        manifestRows.push({ saved_name: "", bytes: "", sha256: "", kind: "attachment", status: "failed",
          file_id: f.file_id || f.key, original_name: f.name || "", http_status: got.http_status, note: got.note });
      }
    }
    record.counts.attachments_saved = saved;
    record.counts.attachments_failed = failed;
    record.counts.attachments_not_attempted = record.attachments.length - saved - failed;

    // 3. Public record.
    const publicName = PREFIX + "_Conversation_" + stamp + "_" + id + ".json";
    const publicBytes = new TextEncoder().encode(JSON.stringify(record, null, 2));
    entries.unshift({ path: publicName, bytes: publicBytes });
    manifestRows.push({ saved_name: publicName, bytes: publicBytes.length, sha256: await sha256Hex(publicBytes),
      kind: "public_record", status: "saved" });

    // 4. Manifest.
    const manifestName = PREFIX + "_Manifest_" + stamp + "_" + id + ".tsv";
    // The manifest lists itself too; its own SHA-256 is left blank because it cannot contain itself.
    manifestRows.push({ saved_name: manifestName, bytes: "", sha256: "", kind: "manifest", status: "saved",
      note: "this manifest; its own SHA-256 is not listed" });
    let manifestText = buildManifest(manifestRows, { conversation_id: id, captured_utc: utc });
    // Adding the byte count can change the length, so repeat until it settles.
    for (let i = 0; i < 5; i++) {
      manifestRows[manifestRows.length - 1].bytes = new TextEncoder().encode(manifestText).length;
      const next = buildManifest(manifestRows, { conversation_id: id, captured_utc: utc });
      if (next === manifestText) break;
      manifestText = next;
    }
    entries.push({ path: manifestName, bytes: new TextEncoder().encode(manifestText) });

    // 5. The single download of the whole run.
    const zipName = PREFIX + "_Capture_" + stamp + "_" + id + ".zip";
    const zip = new Blob(buildZipParts(entries, utc), { type: "application/zip" });
    saveBlob(zip, zipName);
    console.log("Done: " + zipName + " (" + entries.length + " files, " + zip.size + " bytes)");
  }

  function limitFileNameBytes(name, maxBytes) {
    const encoder = new TextEncoder();
    if (encoder.encode(name).length <= maxBytes) return name;
    const dot = name.lastIndexOf(".");
    const ext = dot > 0 && encoder.encode(name.slice(dot)).length <= 12 ? name.slice(dot) : "";
    const stem = ext ? name.slice(0, dot) : name;
    const budget = maxBytes - encoder.encode(ext).length;
    let out = "", used = 0;
    for (const ch of stem) {
      const n = encoder.encode(ch).length;
      if (used + n > budget) break;
      out += ch;
      used += n;
    }
    return out + ext;
  }

  const api = {
    PREFIX_OVERRIDE, VERSION, titleForFileName, prefixFor, processConversation, fetchReferencedFile, buildManifest, isVisibleTurn,
    exclusionReason, collectFiles, sha256Hex, safeName, runCapture, buildZipParts, crc32, FETCH_TIMEOUT_MS
  };
  globalThis.ChatGPTCaptureV5 = api;

  if (inBrowserPage) runCapture().catch(error => console.error("Capture failed:", error && error.message ? error.message : error));
})();

// MIT License
//
// Copyright (c) 2026 Richard Collins, The Internet Foundation
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.
