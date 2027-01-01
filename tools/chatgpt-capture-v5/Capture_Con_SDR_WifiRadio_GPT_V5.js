// Capture_Con_SDR_WifiRadio_GPT_V5.js
// ChatGPT conversation capture, version V5. MIT License (see end of file).
// Written by Grok Bot for Richard Collins, The Internet Foundation, Dec 31, 2026.
// Builds on Capture_Con_SDR_WifiRadio_GPT_V4.js written by ChatGPT (OpenAI GPT)
// with Richard Collins. V5 keeps V4's clean "messages" list unchanged so the
// two versions can be compared directly, and adds what V4 left out.
//
// HOW TO RUN
//   Open the conversation at https://chatgpt.com/c/<conversation id>, press F12,
//   open the Console tab, type "allow pasting" if Chrome asks, paste this whole
//   file, and press Enter. If Chrome asks to allow multiple downloads, allow it.
//   Everything is saved to the browser's download folder. Nothing is sent
//   anywhere except to chatgpt.com, to read this conversation and its files.
//
// WHAT IT SAVES (PREFIX is the project name below; <utc> is like 20270101T001704.727Z)
//   1. PREFIX_Conversation_<utc>_<id>.json
//        The public record. Same name pattern and same "messages" as V4:
//        the visible user and assistant turns on the current branch.
//        Added: branches (every visible turn on every branch, with parent and
//        children), research_provenance (citations, source URLs, content
//        references, search results, tool calls and their results, as found),
//        attachments (each referenced file with name, id, size, type, SHA-256
//        and status), counts (everything captured or excluded, with reasons),
//        and the SHA-256 and byte size of the private original.
//   2. PREFIX_Conversation_PRIVATE_original_<utc>_<id>.json
//        The server response exactly as received, byte for byte. PRIVATE:
//        keep it on your own computer. It may hold internal or private
//        information, so do not publish it.
//   3. PREFIX_File_<utc>_<id>_<file id>_<original name>
//        One file for each referenced attachment, image or generated file.
//   4. PREFIX_Manifest_<utc>_<id>.tsv
//        A tab-separated list of every file saved, with bytes, SHA-256, kind
//        and status.
//   The Console prints only the names of the files saved.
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

  const PREFIX = "Con_SDR_WifiRadio_GPT"; // Change for another project.
  const VERSION = "V5";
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
        project: opt.prefix || PREFIX, capture_version: VERSION, captured_utc: opt.captured_utc || null,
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

  // ---------- file downloads (browser or test) ----------

  // deps: { fetch, token, conversationId, origin }
  // Returns { ok, bytes, mime, name, http_status, note }.
  async function fetchReferencedFile(f, deps) {
    const origin = deps.origin || ORIGIN;
    const auth = { Authorization: "Bearer " + deps.token };
    const attempts = [];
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
    let lastStatus = null;
    for (const u of urls) {
      let r;
      try { r = await deps.fetch(u, { headers: auth, credentials: "include" }); }
      catch (e) { attempts.push(shortUrl(u, origin) + ": " + e.message); continue; }
      lastStatus = r.status;
      if (!r.ok) { attempts.push(shortUrl(u, origin) + ": HTTP " + r.status); continue; }
      const ct = (r.headers && r.headers.get && r.headers.get("content-type")) || "";
      if (!f.file_id && !ct.includes("application/json")) {
        const bytes = new Uint8Array(await r.arrayBuffer());
        return { ok: true, bytes, mime: ct || null, name: null, http_status: r.status, note: shortUrl(u, origin) };
      }
      let meta;
      try { meta = JSON.parse(await r.text()); }
      catch (e) { attempts.push(shortUrl(u, origin) + ": reply was not JSON"); continue; }
      const link = meta && (meta.download_url || meta.url);
      if (!meta || meta.status === "error" || !link) {
        attempts.push(shortUrl(u, origin) + ": " + ((meta && (meta.error_message || meta.error_code)) || "no download_url"));
        continue;
      }
      const abs = new URL(link, origin).href;
      const sameOrigin = abs.startsWith(origin + "/");
      let d;
      try {
        d = await deps.fetch(abs, sameOrigin ? { headers: auth, credentials: "include" } : { credentials: "omit" });
      } catch (e) { attempts.push("download_url: " + e.message); continue; }
      if (!d.ok) { attempts.push("download_url: HTTP " + d.status); lastStatus = d.status; continue; }
      const bytes = new Uint8Array(await d.arrayBuffer());
      const mime = (d.headers && d.headers.get && d.headers.get("content-type")) || null;
      return { ok: true, bytes, mime, name: meta.file_name || null, http_status: d.status, note: shortUrl(u, origin) };
    }
    return { ok: false, bytes: null, mime: null, name: null, http_status: lastStatus, note: attempts.join(" | ") };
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

  // ---------- browser capture ----------

  function saveBlob(blob, filename) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    if (a.remove) a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 120000);
  }

  const sleep = ms => new Promise(res => setTimeout(res, ms));

  async function runCapture() {
    const id = location.pathname.match(/^\/c\/([^/]+)\/?$/)?.[1];
    if (location.hostname !== "chatgpt.com" || !id)
      throw new Error("Open the ChatGPT conversation first.");

    const session = await fetch("/api/auth/session");
    if (!session.ok) throw new Error("Session HTTP " + session.status);
    const { accessToken } = await session.json();
    if (!accessToken) throw new Error("No session token.");
    const response = await fetch("/backend-api/conversation/" + id,
      { headers: { Authorization: "Bearer " + accessToken } });
    if (!response.ok) throw new Error("Conversation HTTP " + response.status);
    // Keep the response exactly as received.
    const rawBytes = new Uint8Array(await response.arrayBuffer());
    const rawText = new TextDecoder("utf-8", { fatal: false }).decode(rawBytes);
    const data = JSON.parse(rawText);

    const utc = new Date().toISOString();
    const stamp = utc.replace(/[-:]/g, "");
    const record = processConversation(data, {
      prefix: PREFIX, conversation_id: id, captured_utc: utc,
      source_url: location.origin + location.pathname, document_title: document.title
    });

    const manifestRows = [];
    const savedNames = [];

    // 1. Private original, byte for byte.
    const originalName = PREFIX + "_Conversation_PRIVATE_original_" + stamp + "_" + id + ".json";
    const originalSha = await sha256Hex(rawBytes);
    saveBlob(new Blob([rawBytes], { type: "application/json" }), originalName);
    savedNames.push(originalName);
    manifestRows.push({ saved_name: originalName, bytes: rawBytes.length, sha256: originalSha,
      kind: "private_original", status: "saved", note: "PRIVATE: keep locally, do not publish" });
    record.provenance.private_original = {
      file_name: originalName, bytes: rawBytes.length, sha256: originalSha,
      note: "The server response exactly as received. Private and local; do not publish."
    };
    await sleep(400);

    // 2. Referenced files.
    let saved = 0, failed = 0;
    const usedNames = new Set();
    for (const f of record.attachments) {
      const got = await fetchReferencedFile(f, { fetch: fetch.bind(globalThis), token: accessToken, conversationId: id, origin: location.origin });
      f.http_status = got.http_status;
      if (got.ok) {
        const original = f.name || got.name || (f.file_id || "generated");
        let name = PREFIX + "_File_" + stamp + "_" + id + "_" + safeName(f.file_id || ("sandbox_" + (f.sandbox_message_id || "")), 80) + "_" + safeName(original, 120);
        let k = 2;
        while (usedNames.has(name)) name = name + "_" + (k++);
        usedNames.add(name);
        const sha = await sha256Hex(got.bytes);
        saveBlob(new Blob([got.bytes], { type: got.mime || "application/octet-stream" }), name);
        savedNames.push(name);
        f.saved_name = name; f.saved_bytes = got.bytes.length; f.sha256 = sha;
        f.downloaded_mime_type = got.mime;
        f.status = "saved";
        f.note = got.note;
        if (f.size_bytes !== null && f.size_bytes !== got.bytes.length)
          f.note += "; size differs from the conversation record (" + f.size_bytes + ")";
        saved++;
        manifestRows.push({ saved_name: name, bytes: got.bytes.length, sha256: sha, kind: "attachment",
          status: "saved", file_id: f.file_id || f.key, original_name: original, http_status: got.http_status, note: f.note });
        await sleep(400);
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
    saveBlob(new Blob([publicBytes], { type: "application/json" }), publicName);
    savedNames.push(publicName);
    manifestRows.push({ saved_name: publicName, bytes: publicBytes.length, sha256: await sha256Hex(publicBytes),
      kind: "public_record", status: "saved" });
    await sleep(400);

    // 4. Manifest.
    const manifestName = PREFIX + "_Manifest_" + stamp + "_" + id + ".tsv";
    // The manifest lists itself too; its own SHA-256 is left blank because it cannot contain itself.
    manifestRows.push({ saved_name: manifestName, bytes: "", sha256: "", kind: "manifest", status: "saved",
      note: "this manifest; its own SHA-256 is not listed" });
    let manifestText = buildManifest(manifestRows, { conversation_id: id, captured_utc: utc });
    const manifestBytes = new TextEncoder().encode(manifestText).length;
    // Adding the byte count can change the length, so repeat until it settles.
    for (let i = 0; i < 5; i++) {
      manifestRows[manifestRows.length - 1].bytes = new TextEncoder().encode(manifestText).length;
      const next = buildManifest(manifestRows, { conversation_id: id, captured_utc: utc });
      if (next === manifestText) break;
      manifestText = next;
    }
    saveBlob(new Blob([manifestText], { type: "text/tab-separated-values" }), manifestName);
    savedNames.push(manifestName);

    for (const n of savedNames) console.log(n);
  }

  const api = {
    PREFIX, VERSION, processConversation, fetchReferencedFile, buildManifest, isVisibleTurn,
    exclusionReason, collectFiles, sha256Hex, safeName, runCapture
  };
  globalThis.ChatGPTCaptureV5 = api;

  const inBrowserPage = typeof window !== "undefined" && typeof document !== "undefined" &&
    typeof location !== "undefined" && location.protocol !== "file:";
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
