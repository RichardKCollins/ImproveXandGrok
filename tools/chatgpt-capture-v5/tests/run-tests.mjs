// run-tests.mjs - offline tests for Capture_Con_SDR_WifiRadio_GPT_V5.js
// Run: node tests/run-tests.mjs [folder with the ESP32 files]
// Writes tests/test-results-<date>.txt and prints only that file name.
// Uses only Node's standard library. No network access.

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const scriptPath = path.join(here, "..", "Capture_Con_SDR_WifiRadio_GPT_V5.js");
const dataDir = process.argv[2] || "/workspace";
const esp32Raw = path.join(dataDir, "chatgpt-share-6b361a41", "console-2026-12-31.json");
const esp32Share = path.join(dataDir, "chatgpt-share-6b361a41", "share.json");
const wifiV4 = path.join(dataDir, "chatgpt-share-6b36f358", "console.json");

const results = [];
let failures = 0;
function check(name, ok, detail) {
  results.push((ok ? "PASS" : "FAIL") + "\t" + name + (detail !== undefined ? "\t" + detail : ""));
  if (!ok) failures++;
}
function note(text) { results.push("NOTE\t" + text); }

const src = fs.readFileSync(scriptPath, "utf8");

// Load the script in a fresh context. With browser=false there is no window, so it only defines functions.
function loadNode() {
  const ctx = { console, crypto: globalThis.crypto, TextEncoder, TextDecoder, URL, setTimeout };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  return ctx.ChatGPTCaptureV5;
}

// Independent copy of V4's walk, written from the V4 script, to compare "messages".
function v4Messages(data) {
  const messages = [], seen = new Set();
  let node = data.current_node;
  while (node) {
    if (seen.has(node) || !data.mapping[node]) throw new Error("Broken conversation chain.");
    seen.add(node);
    const { message: m, parent } = data.mapping[node];
    const role = m?.author?.role, meta = m?.metadata || {};
    if (["user", "assistant"].includes(role) &&
        (!m.channel || ["final", "commentary"].includes(m.channel)) &&
        (!m.recipient || m.recipient === "all") &&
        !meta.is_visually_hidden_from_conversation && !meta.is_hidden &&
        !meta.is_user_system_message && !meta.is_system_message &&
        !meta.is_internal && !meta.is_redacted &&
        ["text", "multimodal_text"].includes(m.content?.content_type)) {
      messages.push({
        id: m.id || node, node_id: node, role, created_unix: m.create_time ?? null,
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
      });
    }
    node = parent;
  }
  messages.reverse();
  return messages;
}

const api = loadNode();
check("script loads in Node without running a capture", !!api && typeof api.processConversation === "function");

// ---------- (a) ESP32 raw response ----------
const rawBuf = fs.readFileSync(esp32Raw);
const esp = JSON.parse(rawBuf.toString("utf8"));
check("ESP32 raw file is the unwrapped /backend-api/conversation response", !!esp.mapping && !!esp.current_node && !esp.provenance);
const nodeCount = Object.keys(esp.mapping).length;
const rec = api.processConversation(esp, { conversation_id: esp.conversation_id });
const v4 = v4Messages(esp);
check("ESP32 nodes total", nodeCount === 622, nodeCount);
check("ESP32 messages identical to V4 (same records, same order)", JSON.stringify(rec.messages) === JSON.stringify(v4), rec.messages.length + " turns");
check("ESP32 current-branch turns: 262 (116 Richard wrote, 146 ChatGPT replied)",
  rec.messages.length === 262 && rec.counts.visible_turns_current_branch_user === 116 && rec.counts.visible_turns_current_branch_assistant === 146,
  rec.messages.length + " = " + rec.counts.visible_turns_current_branch_user + " + " + rec.counts.visible_turns_current_branch_assistant);
check("ESP32 V4 message keys unchanged", JSON.stringify(Object.keys(rec.messages[0])) === JSON.stringify(["id","node_id","role","created_unix","updated_unix","model","parts","attachments"]));
check("ESP32 visible turns on all branches", rec.counts.visible_turns_all_branches === rec.branches.turns.length, rec.counts.visible_turns_all_branches);
check("ESP32 visible turns off the current branch", true, rec.counts.visible_turns_off_current_branch);
check("ESP32 leaf nodes (branches)", rec.counts.branches_leaf_nodes === rec.branches.list.length, rec.counts.branches_leaf_nodes);
check("ESP32 branch points", true, rec.counts.branch_points);
check("ESP32 side branches off the current branch", rec.counts.side_branches_off_current === 2, rec.counts.side_branches_off_current);
const sideLeaves = rec.branches.list.filter(b => !b.is_current_branch);
check("ESP32 both side branches end in a stopped-thinking recap", sideLeaves.length === 2 && sideLeaves.every(b => b.leaf_classification === "reasoning_recap"),
  sideLeaves.map(b => b.leaf_node_id.slice(0, 8) + ":" + b.leaf_classification).join(", "));

// Branch records carry relationships.
const t0 = rec.branches.turns[0];
check("branch turns carry node_id, parent_id, children, on_current_branch",
  rec.branches.turns.every(t => "node_id" in t && "parent_id" in t && Array.isArray(t.children) && typeof t.on_current_branch === "boolean"), Object.keys(t0).join(","));
const curIds = rec.branches.turns.filter(t => t.on_current_branch).map(t => t.node_id).sort().join(",");
check("branch turns on the current branch are exactly the messages", curIds === rec.messages.map(m => m.node_id).sort().join(","));

// Every node accounted for once.
const idx = rec.branches.nodes;
const idxIds = new Set(idx.map(n => n.node_id));
check("node index lists every node once", idx.length === nodeCount && idxIds.size === nodeCount, idx.length);
const classCount = {};
for (const n of idx) classCount[n.classification] = (classCount[n.classification] || 0) + 1;
const excludedSum = Object.values(rec.counts.excluded_by_reason).reduce((a, b) => a + b, 0);
check("counts: visible + excluded = nodes total", rec.counts.nodes_visible_turns + excludedSum === nodeCount && rec.counts.nodes_accounted === nodeCount,
  rec.counts.nodes_visible_turns + " + " + excludedSum + " = " + nodeCount);
const exFromIndex = Object.assign({}, classCount); delete exFromIndex.visible_turn;
check("excluded_by_reason matches the node index", JSON.stringify(Object.entries(exFromIndex).sort()) === JSON.stringify(Object.entries(rec.counts.excluded_by_reason).sort()),
  JSON.stringify(rec.counts.excluded_by_reason));
check("node index parent/children agree with the mapping", idx.every(n => {
  const m = esp.mapping[n.node_id];
  return (m.parent ?? null) === n.parent_id && n.children.every(c => esp.mapping[c] && esp.mapping[c].parent === n.node_id);
}));

// Provenance.
const pk = rec.counts.research_provenance_by_kind;
check("ESP32 research provenance items", rec.research_provenance.length === rec.counts.research_provenance_items, rec.research_provenance.length + " " + JSON.stringify(pk));
let rawSrg = 0, rawCr = 0, rawTool = 0, rawRecap = 0, rawCit = 0;
for (const n of Object.values(esp.mapping)) {
  const m = n.message; if (!m) continue;
  const md = m.metadata || {};
  rawSrg += (md.search_result_groups || []).length;
  rawCr += (md.content_references || []).length;
  if (m.author && m.author.role === "tool") rawTool++;
  if (m.content && m.content.content_type === "reasoning_recap") rawRecap++;
  if (Array.isArray(md.citations) && md.citations.length) rawCit++;
}
check("provenance search_result_group count equals the raw data", pk.search_result_group === rawSrg, pk.search_result_group + " / " + rawSrg);
check("provenance content_reference count equals the raw data", pk.content_reference === rawCr, pk.content_reference + " / " + rawCr);
check("provenance tool results equal the raw data", (pk.tool_result || 0) === rawTool, (pk.tool_result || 0) + " / " + rawTool);
check("provenance reasoning recaps equal the raw data", pk.reasoning_recap === rawRecap, pk.reasoning_recap + " / " + rawRecap);
check("provenance citations equal the raw data", (pk.citations || 0) === rawCit, (pk.citations || 0) + " / " + rawCit);
check("every provenance item is linked to a turn or says none", rec.research_provenance.every(it => "linked_turn_node_id" in it && it.linked_turn_relation));
const unlinked = rec.research_provenance.filter(it => !it.linked_turn_node_id).length;
check("provenance items linked to a visible turn", unlinked === 0, "unlinked " + unlinked);
check("search result entries with a URL", true, rec.counts.search_result_entries_with_url + " of " + rec.counts.search_result_entries);
// content references carried unchanged
const crItems = rec.research_provenance.filter(it => it.kind === "content_reference");
let crSame = 0;
for (const it of crItems) {
  const raw = esp.mapping[it.node_id].message.metadata.content_references[it.index];
  if (JSON.stringify(raw) === JSON.stringify(it.content_reference)) crSame++;
}
check("content references carried exactly as found", crSame === crItems.length, crSame + " / " + crItems.length);

// Attachments.
const attIds = new Set(), ptrIds = new Set(), crIds = new Set();
for (const n of Object.values(esp.mapping)) {
  const m = n.message; if (!m) continue;
  for (const a of (m.metadata || {}).attachments || []) if (a.id) attIds.add(a.id);
  for (const cr of (m.metadata || {}).content_references || []) if (cr.type === "file" && cr.id) crIds.add(cr.id);
}
for (const mm of rawBuf.toString("utf8").matchAll(/(?:sediment|file-service):\/\/([^"?\\]+)/g)) ptrIds.add(mm[1]);
const union = new Set([...attIds, ...ptrIds, ...crIds]);
const got = new Set(rec.attachments.map(a => a.key));
check("ESP32 attachments referenced = union of attachments, asset pointers and file references",
  got.size === union.size && [...union].every(k => got.has(k)),
  rec.attachments.length + " (attachments " + attIds.size + ", asset pointers " + ptrIds.size + ", file references " + crIds.size + ")");
const sandboxOnly = rec.attachments.filter(a => !a.file_id).length;
check("ESP32 generated files without an id (sandbox only)", true, sandboxOnly);
const bySource = {};
for (const a of rec.attachments) for (const s of a.sources) bySource[s] = (bySource[s] || 0) + 1;
note("ESP32 attachment sources: " + JSON.stringify(bySource));
check("public record has no raw blob", !JSON.stringify(rec).includes("\"mapping\""));

// ---------- (b) share-page data for the same conversation, a raw-like structure with tool calls ----------
const share = JSON.parse(fs.readFileSync(esp32Share, "utf8"));
const recS = api.processConversation(share, { conversation_id: share.conversation_id });
const v4S = v4Messages(share);
check("share data messages identical to V4", JSON.stringify(recS.messages) === JSON.stringify(v4S), recS.messages.length + " turns");
const exS = Object.values(recS.counts.excluded_by_reason).reduce((a, b) => a + b, 0);
check("share data: visible + excluded = nodes total", recS.counts.nodes_visible_turns + exS === Object.keys(share.mapping).length,
  recS.counts.nodes_visible_turns + " + " + exS + " = " + Object.keys(share.mapping).length);
note("share data excluded by reason: " + JSON.stringify(recS.counts.excluded_by_reason));
note("share data provenance by kind: " + JSON.stringify(recS.counts.research_provenance_by_kind));
const calls = recS.research_provenance.filter(it => it.kind === "tool_call").length;
const toolRes = recS.research_provenance.filter(it => it.kind === "tool_result").length;
check("share data keeps tool calls (recipient not all) and tool results", calls > 0 && toolRes > 0, "tool_call " + calls + ", tool_result " + toolRes);

// ---------- WiFi conversation: only the V4 output exists ----------
const wifi = JSON.parse(fs.readFileSync(wifiV4, "utf8"));
note("WiFi V4 output: " + wifi.messages.length + " turns (" + wifi.provenance.user_messages + " user, " + wifi.provenance.assistant_messages +
  " assistant), conversation " + wifi.provenance.conversation_id + ". Its raw response is not on the box, so V5 on it is Richard's live test.");
const wifiAtt = new Set();
for (const m of wifi.messages) {
  for (const a of m.attachments) wifiAtt.add(a.id);
  for (const p of m.parts) if (p && typeof p === "object" && p.asset_pointer) wifiAtt.add(p.asset_pointer.split("://")[1]);
}
note("WiFi files referenced in the V4 output: " + wifiAtt.size);

// ---------- synthetic conversation with branches, hidden and system nodes ----------
function mk(id, parent, children, message) { return { id, message, parent, children }; }
const syn = {
  title: "synthetic", conversation_id: "syn-1", current_node: "a2",
  mapping: {
    root: mk("root", null, ["u1"], null),
    u1: mk("u1", "root", ["s1", "a1"], { id: "u1", author: { role: "user" }, content: { content_type: "text", parts: ["Q"] }, metadata: { attachments: [{ id: "file_A", name: "a.txt", mime_type: "text/plain", size: 3 }] } }),
    s1: mk("s1", "u1", [], { id: "s1", author: { role: "assistant" }, content: { content_type: "text", parts: ["old reply"] }, metadata: {} }),
    a1: mk("a1", "u1", ["t1"], { id: "a1", author: { role: "assistant" }, recipient: "web.run", channel: "commentary", content: { content_type: "text", parts: ["search query"] }, metadata: {} }),
    t1: mk("t1", "a1", ["h1"], { id: "t1", author: { role: "tool", name: "web.run" }, content: { content_type: "text", parts: ["results"] }, metadata: {} }),
    h1: mk("h1", "t1", ["y1"], { id: "h1", author: { role: "system" }, content: { content_type: "text", parts: ["sys"] }, metadata: {} }),
    y1: mk("y1", "h1", ["u2"], { id: "y1", author: { role: "assistant" }, channel: "final", recipient: "all", content: { content_type: "text", parts: ["Answer [1]"] },
      metadata: { citations: [{ metadata: { url: "https://example.org/" } }], content_references: [{ type: "grouped_webpages", items: [{ url: "https://example.org/" }] }] } }),
    u2: mk("u2", "y1", ["a2", "a3"], { id: "u2", author: { role: "user" }, content: { content_type: "multimodal_text", parts: [{ content_type: "image_asset_pointer", asset_pointer: "sediment://file_B?shared_conversation_id=x", size_bytes: 9 }, "look"] }, metadata: {} }),
    a2: mk("a2", "u2", [], { id: "a2", author: { role: "assistant" }, channel: "final", content: { content_type: "text", parts: ["Edited answer. [gen](sandbox:/mnt/data/gen.csv)"] }, metadata: {} }),
    a3: mk("a3", "u2", [], { id: "a3", author: { role: "assistant" }, channel: "final", content: { content_type: "text", parts: ["Alternate answer"] }, metadata: { is_visually_hidden_from_conversation: false } })
  }
};
const rs = api.processConversation(syn, { conversation_id: "syn-1" });
check("synthetic messages identical to V4", JSON.stringify(rs.messages) === JSON.stringify(v4Messages(syn)), rs.messages.map(m => m.node_id).join(","));
check("synthetic current branch has 4 visible turns", rs.messages.length === 4, rs.messages.length);
check("synthetic all-branch visible turns = 6 (adds old reply s1 and alternate a3)", rs.counts.visible_turns_all_branches === 6, rs.counts.visible_turns_all_branches);
check("synthetic off-branch visible turns = 2", rs.counts.visible_turns_off_current_branch === 2, rs.counts.visible_turns_off_current_branch);
check("synthetic leaves = 3", rs.counts.branches_leaf_nodes === 3, rs.counts.branches_leaf_nodes);
note("synthetic excluded by reason: " + JSON.stringify(rs.counts.excluded_by_reason));
check("synthetic excluded: tool_call sent_to_tool, tool result, system", rs.counts.excluded_by_reason.sent_to_tool === 1 && rs.counts.excluded_by_reason.tool_call_or_result === 1 && rs.counts.excluded_by_reason.system_message === 1);
const synKeys = rs.attachments.map(a => a.key).sort();
check("synthetic files: attachment file_A, pointer file_B, sandbox gen.csv", JSON.stringify(synKeys) === JSON.stringify(["file_A", "file_B", "sandbox:a2:/mnt/data/gen.csv"]), synKeys.join(","));
check("synthetic citations kept", rs.research_provenance.some(it => it.kind === "citations" && it.linked_turn_node_id === "y1"));
check("synthetic tool call linked to the following reply", rs.research_provenance.some(it => it.kind === "tool_call" && it.node_id === "a1" && it.linked_turn_node_id === "y1"));

// ---------- downloads with mocked fetch ----------
function mockResponse(status, body, ct) {
  const buf = typeof body === "string" ? new TextEncoder().encode(body) : body;
  return { ok: status >= 200 && status < 300, status, headers: { get: () => ct || "" },
    text: async () => new TextDecoder().decode(buf), arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) };
}
const fileBytes = new TextEncoder().encode("hello file");
const calls2 = [];
const mockFetch = async (u, opt) => {
  calls2.push(u + " auth=" + !!(opt && opt.headers && opt.headers.Authorization));
  if (u.includes("/backend-api/files/download/file_A")) return mockResponse(404, "{}", "application/json");
  if (u.includes("/backend-api/files/file_A/download")) return mockResponse(200, JSON.stringify({ download_url: "https://files.example.net/a?sig=1", file_name: "a.txt" }), "application/json");
  if (u.startsWith("https://files.example.net/a")) return mockResponse(200, fileBytes, "text/plain");
  if (u.includes("file_B")) return mockResponse(200, JSON.stringify({ status: "error", error_code: "file_not_found" }), "application/json");
  if (u.includes("/interpreter/download")) return mockResponse(200, JSON.stringify({ download_url: "/backend-api/estuary/content?id=gen" }), "application/json");
  if (u.includes("/backend-api/estuary/content")) return mockResponse(200, new TextEncoder().encode("x,y\n1,2\n"), "text/csv");
  return mockResponse(500, "", "");
};
const deps = { fetch: mockFetch, token: "T", conversationId: "syn-1", origin: "https://chatgpt.com" };
const gA = await api.fetchReferencedFile(rs.attachments.find(a => a.key === "file_A"), deps);
check("download falls back to /backend-api/files/<id>/download after a 404", gA.ok && new TextDecoder().decode(gA.bytes) === "hello file", gA.note);
check("download_url on another host is fetched without the token", calls2.some(c => c.startsWith("https://files.example.net/a") && c.endsWith("auth=false")));
const gB = await api.fetchReferencedFile(rs.attachments.find(a => a.key === "file_B"), deps);
check("download failure recorded with status", !gB.ok && gB.http_status === 200 && /file_not_found/.test(gB.note), gB.note);
const gC = await api.fetchReferencedFile(rs.attachments.find(a => !a.file_id), deps);
check("sandbox generated file downloaded through interpreter endpoint", gC.ok && new TextDecoder().decode(gC.bytes) === "x,y\n1,2\n", gC.note);

// ---------- full browser run in a simulated page ----------
async function browserRun(rawText, fetchImpl) {
  const downloads = [];
  const logs = [];
  const elements = [];
  const ctx = {
    console: { log: (...a) => logs.push(a.map(String).join(" ")), error: (...a) => logs.push("ERROR " + a.map(String).join(" ")) },
    crypto: globalThis.crypto, TextEncoder, TextDecoder, URL, setTimeout, Blob,
    location: { hostname: "chatgpt.com", pathname: "/c/syn-1", origin: "https://chatgpt.com", protocol: "https:" },
    document: {
      title: "synthetic",
      createElement: () => { const a = { click() { downloads.push({ name: a.download, blob: a.blob }); } }; elements.push(a); return a; },
      body: { appendChild() {} }
    },
    URL: class extends URL { static createObjectURL(b) { ctx.__last = b; return "blob:x"; } static revokeObjectURL() {} },
  };
  ctx.window = ctx;
  ctx.fetch = fetchImpl(ctx);
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  // Wait for the async capture, including the short pauses between downloads.
  for (let i = 0; i < 200 && !downloads.some(d => d.name.includes("_Manifest_")); i++) await new Promise(r => setTimeout(r, 50));
  for (const d of downloads) d.bytes = Buffer.from(await d.blob.arrayBuffer());
  return { downloads, logs };
}
const rawSyn = JSON.stringify(syn, null, 1) + "\n";
const pageFetch = (ctx) => async (u, opt) => {
  const url = String(u);
  if (url === "/api/auth/session") return { ok: true, status: 200, json: async () => ({ accessToken: "T" }) };
  if (url.startsWith("/backend-api/conversation/syn-1") && !url.includes("interpreter")) {
    const b = new TextEncoder().encode(rawTextForPage);
    return { ok: true, status: 200, arrayBuffer: async () => b.buffer.slice(0) };
  }
  const r = await mockFetch(url.startsWith("/") ? "https://chatgpt.com" + url : url, opt);
  return r;
};
let rawTextForPage = rawSyn;
// Capture blobs: patch createElement to remember the blob via createObjectURL.
const downloads = [];
const logs = [];
{
  const ctx = {
    console: { log: (...a) => logs.push(a.map(String).join(" ")), error: (...a) => logs.push("ERROR " + a.map(String).join(" ")) },
    crypto: globalThis.crypto, TextEncoder, TextDecoder, setTimeout, Blob,
    location: { hostname: "chatgpt.com", pathname: "/c/syn-1", origin: "https://chatgpt.com", protocol: "https:" },
    document: { title: "synthetic", createElement: () => { const a = { click() { downloads.push({ name: a.download, blob: ctx.__last }); } }; return a; }, body: { appendChild() {} } },
  };
  ctx.URL = class extends URL { static createObjectURL(b) { ctx.__last = b; return "blob:x"; } static revokeObjectURL() {} };
  ctx.window = ctx;
  ctx.fetch = pageFetch(ctx);
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  for (let i = 0; i < 200 && !downloads.some(d => d.name.includes("_Manifest_")); i++) await new Promise(r => setTimeout(r, 50));
  for (const d of downloads) d.bytes = Buffer.from(await d.blob.arrayBuffer());
}
const names = downloads.map(d => d.name);
check("simulated page run saved files", downloads.length >= 4, names.join(" | "));
check("console prints only saved file names", JSON.stringify(logs) === JSON.stringify(names), logs.join(" | "));
const orig = downloads.find(d => d.name.includes("_PRIVATE_original_"));
check("private original is byte-for-byte the response", !!orig && orig.bytes.equals(Buffer.from(rawSyn, "utf8")), orig && orig.name);
const pub = downloads.find(d => /_Conversation_\d/.test(d.name));
const pubJson = pub ? JSON.parse(pub.bytes.toString("utf8")) : null;
check("public record names the private original with matching SHA-256 and size",
  !!pubJson && pubJson.provenance.private_original.file_name === orig.name &&
  pubJson.provenance.private_original.sha256 === crypto.createHash("sha256").update(orig.bytes).digest("hex") &&
  pubJson.provenance.private_original.bytes === orig.bytes.length);
check("public record does not contain the raw mapping", !!pub && !pub.bytes.toString("utf8").includes("\"mapping\""));
check("public record VERSION is V5 and messages equal V4", !!pubJson && pubJson.provenance.capture_version === "V5" && JSON.stringify(pubJson.messages) === JSON.stringify(v4Messages(syn)));
check("public record file name follows V4 pattern", !!pub && /^Con_SDR_WifiRadio_GPT_Conversation_\d{8}T\d{6}\.\d{3}Z_syn-1\.json$/.test(pub.name), pub && pub.name);
const attSaved = downloads.filter(d => d.name.includes("_File_"));
check("attachment files saved with conversation id in the name", attSaved.length === 2 && attSaved.every(d => d.name.includes("_syn-1_")), attSaved.map(d => d.name).join(" | "));
check("attachment counts in public record: 3 referenced, 2 saved, 1 failed",
  !!pubJson && pubJson.counts.attachments_referenced === 3 && pubJson.counts.attachments_saved === 2 && pubJson.counts.attachments_failed === 1,
  pubJson && [pubJson.counts.attachments_referenced, pubJson.counts.attachments_saved, pubJson.counts.attachments_failed].join("/"));
const man = downloads.find(d => d.name.includes("_Manifest_"));
const manLines = man ? man.bytes.toString("utf8").trim().split("\n") : [];
const manRows = manLines.filter(l => !l.startsWith("#"));
check("manifest lists every saved file plus the failed attachment", manRows.length === downloads.length + 1, manRows.length + " rows, " + downloads.length + " files");
const shaOk = downloads.filter(d => !d.name.includes("_Manifest_")).every(d => man && man.bytes.toString("utf8").includes(crypto.createHash("sha256").update(d.bytes).digest("hex")));
const manRow = manRows.find(l => l.includes("\tmanifest\t"));
check("manifest lists itself with its own byte count", !!manRow && Number(manRow.split("\t")[1]) === man.bytes.length, manRow ? manRow.split("\t")[1] + " / " + man.bytes.length : "missing");
check("manifest SHA-256 values match the saved files", shaOk);
check("manifest is tab separated with a # header", !!man && manLines.some(l => l.startsWith("# saved_name\tbytes\tsha256\tkind\tstatus")));
note("simulated run manifest:\n" + (man ? man.bytes.toString("utf8") : ""));

// ---------- write results ----------
const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
const out = path.join(here, "test-results-" + stamp + ".txt");
const header = ["# ChatGPT capture V5 offline tests", "# script\t" + path.basename(scriptPath),
  "# script_sha256\t" + crypto.createHash("sha256").update(src).digest("hex"),
  "# checks\t" + results.filter(r => !r.startsWith("NOTE")).length, "# failures\t" + failures];
fs.writeFileSync(out, header.concat(results).join("\n") + "\n");
console.log(path.basename(out));
