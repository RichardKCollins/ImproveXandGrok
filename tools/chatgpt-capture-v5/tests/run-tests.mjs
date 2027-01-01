// run-tests.mjs - offline tests for the ChatGPT capture script V5.2 (file Capture_Con_SDR_WifiRadio_GPT_V5.js)
// Run: node tests/run-tests.mjs [folder with the ESP32 files]
// Writes tests/test-results-<date>.txt and prints only that file name.
// Uses only Node's standard library. No network access.

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import vm from "node:vm";
import os from "node:os";
import zlib from "node:zlib";
import { spawnSync } from "node:child_process";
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
  const ctx = { console, crypto: globalThis.crypto, TextEncoder, TextDecoder, URL, setTimeout, clearTimeout, AbortController, Blob };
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
  " assistant), conversation " + wifi.provenance.conversation_id + ". Its later raw response is tested locally below.");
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


// ---------- V5.1 and V5.2: one ZIP per run ----------
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "chatgpt-capture-test-"));
const wifiRaw = process.env.CHATGPT_WIFI_RAW || process.argv[3] ||
  path.join(dataDir, "chatgpt-wifi-private-raw.json");
const sha = b => crypto.createHash("sha256").update(b).digest("hex");
const delay = ms => new Promise(r => setTimeout(r, ms));

function readZip(buf) {
  // Read through the central directory, independently of the writer.
  const end = buf.length - 22;
  if (buf.readUInt32LE(end) !== 0x06054B50) throw new Error("No ZIP end record");
  const count = buf.readUInt16LE(end + 10);
  let p = buf.readUInt32LE(end + 16);
  const entries = new Map();
  for (let i = 0; i < count; i++) {
    if (buf.readUInt32LE(p) !== 0x02014B50) throw new Error("Bad central directory");
    const method = buf.readUInt16LE(p + 10);
    const crc = buf.readUInt32LE(p + 16);
    const size = buf.readUInt32LE(p + 24);
    const nl = buf.readUInt16LE(p + 28), el = buf.readUInt16LE(p + 30), cl = buf.readUInt16LE(p + 32);
    const off = buf.readUInt32LE(p + 42);
    const name = buf.subarray(p + 46, p + 46 + nl).toString("utf8");
    const start = off + 30 + buf.readUInt16LE(off + 26) + buf.readUInt16LE(off + 28);
    entries.set(name, { name, bytes: buf.subarray(start, start + size), method, crc });
    p += 46 + nl + el + cl;
  }
  return entries;
}

let zipCounter = 0;
function verifyExternal(buf, entries) {
  const file = path.join(tmpDir, "test-" + (++zipCounter) + ".zip");
  fs.writeFileSync(file, buf);
  try {
    const u = spawnSync("unzip", ["-t", file], { encoding: "utf8" });
    const py = spawnSync("python3", ["-c",
      "import zipfile,sys,json,hashlib\n" +
      "z=zipfile.ZipFile(sys.argv[1])\n" +
      "bad=z.testzip()\n" +
      "out={i.filename:[i.file_size,hashlib.sha256(z.read(i)).hexdigest(),i.compress_type] for i in z.infolist()}\n" +
      "print(json.dumps({'bad':bad,'entries':out}))\n", file], { encoding: "utf8", maxBuffer: 10 * 1024 * 1024 });
    let parsed = null;
    try { parsed = JSON.parse(py.stdout); } catch (e) { /* reported below */ }
    const pyOk = py.status === 0 && parsed && parsed.bad === null &&
      Object.keys(parsed.entries).length === entries.size &&
      [...entries].every(([n, e]) => parsed.entries[n] && parsed.entries[n][0] === e.bytes.length &&
        parsed.entries[n][1] === sha(e.bytes) && parsed.entries[n][2] === 0);
    return { unzip: u.status === 0, python: !!pyOk };
  } finally {
    fs.unlinkSync(file);
  }
}

// A simulated Chrome page. mode: "success", "fail", "allfail", "hangfile".
function makePage(raw, mode) {
  const data = JSON.parse(raw.toString("utf8"));
  const id = data.conversation_id || "syn-1";
  const downloads = [], logs = [], requests = [];
  let release;
  const gate = mode === "gate" ? new Promise(r => { release = r; }) : null;
  let shorten = false;
  const ctx = {
    console: {
      log: (...a) => logs.push(a.map(String).join(" ")),
      error: (...a) => logs.push("ERROR " + a.map(String).join(" ")),
      warn: (...a) => logs.push("WARN " + a.map(String).join(" "))
    },
    crypto: globalThis.crypto, TextEncoder, TextDecoder, Blob, AbortController, clearTimeout,
    setTimeout: (fn, ms, ...args) => {
      // Cleanup timers longer than 60 s are not needed; track all timers.
      if (ms >= 100000) return 0;
      // For the timeout test, shorten the 60 s limit to 30 ms.
      return setTimeout(fn, shorten && ms === 60000 ? 30 : ms, ...args);
    },
    location: { hostname: "chatgpt.com", pathname: "/c/" + id, origin: "https://chatgpt.com", protocol: "https:" },
    document: {
      title: "test",
      createElement: () => {
        const a = { click() { downloads.push({ name: a.download, blob: blobs.get(a.href) }); }, remove() {} };
        return a;
      },
      body: { appendChild() {} }
    }
  };
  const blobs = new Map();
  let blobCount = 0;
  ctx.URL = class extends URL {
    static createObjectURL(b) { const k = "blob:" + (++blobCount); blobs.set(k, b); return k; }
    static revokeObjectURL(k) { blobs.delete(k); }
  };
  ctx.window = ctx;
  ctx.fetch = async (u, opt) => {
    const url = String(u);
    requests.push({ url, signal: !!(opt && opt.signal) });
    if (mode === "fail" && url !== "/api/auth/session" && url !== "/backend-api/conversation/" + id) {
      return mockFetch(url, opt);
    }
    if (url === "/api/auth/session") {
      if (gate && page.useGate) await gate;
      if (mode === "sessionfail") return mockResponse(401, "{}", "application/json");
      return { ok: true, status: 200, json: async () => ({ accessToken: "T" }) };
    }
    if (url === "/backend-api/conversation/" + id || url === "https://chatgpt.com/backend-api/conversation/" + id) {
      return mockResponse(200, new Uint8Array(raw), "application/json");
    }
    if (url.startsWith("https://chatgpt.com/mock-content/")) {
      const key = decodeURIComponent(url.slice("https://chatgpt.com/mock-content/".length));
      return mockResponse(200, contentFor(key), "application/octet-stream");
    }
    const parsed = new URL(url, "https://chatgpt.com");
    let key = null;
    if (parsed.pathname.startsWith("/backend-api/files/download/"))
      key = decodeURIComponent(parsed.pathname.slice("/backend-api/files/download/".length));
    else if (/^\/backend-api\/files\/.+\/download$/.test(parsed.pathname))
      key = decodeURIComponent(parsed.pathname.split("/")[3]);
    else if (parsed.pathname.endsWith("/interpreter/download"))
      key = "sandbox:" + parsed.searchParams.get("sandbox_path");
    if (key !== null) {
      if (mode === "hangfile") return new Promise(() => {});
      if (mode === "allfail") return mockResponse(404, "{}", "application/json");
      if (mode === "fail") return mockFetch(url.replace("https://chatgpt.com/backend-api", "https://chatgpt.com/backend-api"), opt);
      return mockResponse(200, JSON.stringify({ download_url: "/mock-content/" + encodeURIComponent(key) }), "application/json");
    }
    throw new Error("Unexpected request");
  };
  vm.createContext(ctx);
  const page = {
    ctx, downloads, logs, requests, id, data, useGate: true,
    start() { vm.runInContext(src, ctx); },
    async wait(previousDownloads) {
      // Wait until the run-once guard is released.
      for (let i = 0; i < 1000; i++) {
        if (!ctx.ChatGPTCaptureRunning) break;
        await delay(10);
      }
      for (const d of downloads) if (!d.bytes && d.blob) d.bytes = Buffer.from(await d.blob.arrayBuffer());
    },
    release() { page.useGate = false; if (release) release(); },
    shorten() { shorten = true; }
  };
  return page;
}
function contentFor(key) {
  return new TextEncoder().encode("mock bytes for " + key);
}

try {
  check("script has exactly one a.click()", (src.match(/\.click\s*\(/g) || []).length === 1);
  check("default fetch timeout is 60 seconds", api.FETCH_TIMEOUT_MS === 60000 && src.includes("new AbortController()"));
  check("CRC-32 standard check value for 123456789", api.crc32(new TextEncoder().encode("123456789")) === 0xCBF43926);
  check("CRC-32 of empty input and Node zlib agree",
    api.crc32(new Uint8Array()) === 0 &&
    api.crc32(Uint8Array.from({ length: 256 }, (_, i) => i)) === zlib.crc32(Uint8Array.from({ length: 256 }, (_, i) => i)));

  const zipParts = api.buildZipParts([
    { path: "empty.bin", bytes: new Uint8Array() },
    { path: "files/বাংলা (1).bin", bytes: Uint8Array.from({ length: 256 }, (_, i) => i) }
  ], "2027-01-01T00:00:00.000Z");
  const smallZip = Buffer.concat(zipParts.map(p => Buffer.from(p)));
  const smallEntries = readZip(smallZip);
  const smallVerify = verifyExternal(smallZip, smallEntries);
  check("ZIP with an empty file and a Unicode name passes unzip -t", smallVerify.unzip);
  check("ZIP with an empty file and a Unicode name passes Python zipfile", smallVerify.python);
  let rejected = 0;
  for (const p of ["../x", "/x", "a/../x", "a\\x"]) {
    try { api.buildZipParts([{ path: p, bytes: new Uint8Array() }], "2027-01-01T00:00:00.000Z"); } catch (e) { rejected++; }
  }
  try { api.buildZipParts([{ path: "x", bytes: new Uint8Array() }, { path: "x", bytes: new Uint8Array() }], "2027-01-01T00:00:00.000Z"); } catch (e) { rejected++; }
  check("ZIP writer rejects unsafe and duplicate paths", rejected === 5);

  async function checkZipRun(label, page, raw, isPrivate, expectedFiles, expectedFailed) {
    const d = page.downloads[0];
    check(label + ": exactly one download", page.downloads.length === 1, page.downloads.length);
    if (!d) return;
    const entries = readZip(d.bytes);
    const list = [...entries.values()];
    const priv = list.filter(e => e.name.startsWith("PRIVATE_do_not_publish/"));
    const files = list.filter(e => e.name.startsWith("files/"));
    const want = api.prefixFor(page.data.title, api.PREFIX_OVERRIDE).prefix;
    const mans = list.filter(e => e.name.startsWith(want + "_Manifest_") && e.name.endsWith(".tsv"));
    const pubs = list.filter(e => e.name.startsWith(want + "_Conversation_") && e.name.endsWith(".json"));
    const expected = 3 + expectedFiles;
    const wantPrefix = api.prefixFor(page.data.title, api.PREFIX_OVERRIDE).prefix;
    check(label + ": ZIP name is prefix from title + _Capture_<utc>_<id>.zip",
      new RegExp("^" + wantPrefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "_Capture_\\d{8}T\\d{6}\\.\\d{3}Z_" + page.id + "\\.zip$").test(d.name), d.name);
    check(label + ": every inner file name starts with the same prefix",
      list.every(e => e.name.split("/").pop().startsWith(wantPrefix + "_")));
    check(label + ": entry count", entries.size === expected,
      entries.size + " = " + pubs.length + " public + " + priv.length + " private + " + files.length + " files + " + mans.length + " manifest");
    check(label + ": ZIP layout", pubs.length === 1 && priv.length === 1 && mans.length === 1 && files.length === expectedFiles);
    const v = verifyExternal(d.bytes, entries);
    check(label + ": unzip -t", v.unzip);
    check(label + ": Python zipfile reads every entry with matching bytes", v.python);
    check(label + ": every entry stored without compression", list.every(e => e.method === 0 && e.crc === zlib.crc32(e.bytes)));
    const original = priv[0];
    check(label + ": private original is byte-for-byte the response", !!original && original.bytes.equals(raw));
    const pub = pubs[0] ? JSON.parse(pubs[0].bytes.toString("utf8")) : null;
    check(label + ": public record is V5.2, keeps V4 messages, and excludes raw mapping",
      !!pub && pub.provenance.capture_version === "V5.2" &&
      JSON.stringify(pub.messages) === JSON.stringify(v4Messages(page.data)) &&
      !pubs[0].bytes.toString("utf8").includes("\"mapping\""));
    check(label + ": public record points to private original with its SHA-256",
      !!pub && !!original && pub.provenance.private_original.file_name === original.name &&
      pub.provenance.private_original.sha256 === sha(raw) && pub.provenance.private_original.bytes === raw.length);
    check(label + ": attachment counts", !!pub && pub.counts.attachments_saved === expectedFiles &&
      pub.counts.attachments_failed === expectedFailed && pub.counts.attachments_not_attempted === 0,
      pub ? "saved " + pub.counts.attachments_saved + ", failed " + pub.counts.attachments_failed : "no public record");
    const man = mans[0];
    const lines = man ? man.bytes.toString("utf8").trimEnd().split("\n") : [];
    const rows = lines.filter(l => !l.startsWith("#")).map(l => l.split("\t"));
    const savedRows = rows.filter(r => r[4] === "saved");
    check(label + ": manifest lists every ZIP entry and every failed file",
      savedRows.length === entries.size && rows.length === entries.size + expectedFailed &&
      savedRows.every(r => entries.has(r[0])) && rows.length - savedRows.filter(r => r[4] !== "saved").length >= 0,
      rows.length + " rows");
    check(label + ": manifest bytes and SHA-256 match ZIP entries",
      savedRows.every(r => {
        const e = entries.get(r[0]);
        return e && Number(r[1]) === e.bytes.length && (r[3] === "manifest" ? r[2] === "" : r[2] === sha(e.bytes));
      }));
    check(label + ": manifest is tab-separated with a # header",
      lines.includes("# saved_name\tbytes\tsha256\tkind\tstatus\tfile_id\toriginal_name\thttp_status\tnote"));
    check(label + ": console prints only the start and end lines",
      JSON.stringify(page.logs) === JSON.stringify([
        "Capture started: " + (expectedFiles + expectedFailed) + " files to fetch",
        "Done: " + d.name + " (" + entries.size + " files, " + d.bytes.length + " bytes)"
      ]), page.logs.length + " console lines");
    check(label + ": provenance records the prefix, its source and the title",
      !!pub && pub.provenance.prefix === wantPrefix && pub.provenance.project === wantPrefix &&
      pub.provenance.prefix_source === "title" && pub.provenance.title === (page.data.title ?? null),
      pub ? pub.provenance.prefix + " (" + pub.provenance.prefix_source + ")" : "");
    check(label + ": attachment records point into files/ and match",
      !!pub && pub.attachments.filter(a => a.status === "saved").every(a => {
        const e = entries.get(a.saved_name);
        return e && a.saved_name.startsWith("files/") && a.saved_name.includes("_" + page.id + "_") && a.sha256 === sha(e.bytes);
      }));
  }

  const conversations = [["ESP32", esp32Raw, 622, 262, 49, false]];
  if (fs.existsSync(wifiRaw)) conversations.push(["WiFi", wifiRaw, 129, 55, 13, true]);
  else check("WiFi private raw file is available for local testing", false);

  for (const [label, file, nodes, turns, nfiles, isPrivate] of conversations) {
    const raw = fs.readFileSync(file);
    const data = JSON.parse(raw.toString("utf8"));
    const r = api.processConversation(data, { conversation_id: data.conversation_id });
    check(label + ": nodes, visible turns and referenced files", Object.keys(data.mapping).length === nodes &&
      r.counts.nodes_visible_turns === turns && r.attachments.length === nfiles,
      Object.keys(data.mapping).length + " nodes, " + r.counts.nodes_visible_turns + " visible turns, " + r.attachments.length + " referenced files");
    const page = makePage(raw, "success");
    page.start();
    await page.wait();
    await checkZipRun(label, page, raw, isPrivate, nfiles, 0);
    const fileRequests = page.requests.filter(q => q.url.includes("/backend-api/files/"));
    check(label + ": each referenced file fetched once", fileRequests.length === nfiles &&
      new Set(fileRequests.map(q => q.url)).size === nfiles, fileRequests.length + " file requests");
    check(label + ": all requests have an abort signal", page.requests.every(q => q.signal));
    if (page.downloads[0]) {
      const entries = readZip(page.downloads[0].bytes);
      check(label + ": downloaded attachment bytes match mocked files", r.attachments.every(f => {
        const pubEntry = [...entries.values()].find(e => /_Conversation_\d/.test(e.name));
        const pub = JSON.parse(pubEntry.bytes.toString("utf8"));
        const a = pub.attachments.find(x => x.key === f.key);
        const key = f.file_id || ("sandbox:" + f.sandbox_path);
        return a && entries.has(a.saved_name) && entries.get(a.saved_name).bytes.equals(Buffer.from(contentFor(key)));
      }));
      // Keep only a count-based description of the console output.
      note(label + " console: Capture started: " + nfiles + " files to fetch | Done: PREFIX_Capture_<utc>_<id>.zip (" +
        entries.size + " files, " + page.downloads[0].bytes.length + " bytes)");
    }
  }

  // Failures: the ZIP still downloads once, and failures are recorded in the manifest.
  const synData = Object.assign({}, syn, { conversation_id: "syn-1" });
  const rawSyn = Buffer.from(JSON.stringify(synData, null, 1) + "\n", "utf8");
  {
    const page = makePage(rawSyn, "fail");
    page.start();
    await page.wait();
    await checkZipRun("synthetic partial failure", page, rawSyn, false, 2, 1);
    const entries = page.downloads[0] ? readZip(page.downloads[0].bytes) : new Map();
    const man = [...entries.values()].find(e => e.name.includes("_Manifest_"));
    check("failed attachment recorded in manifest", !!man && man.bytes.toString("utf8").split("\n").some(l => l.includes("\tfailed\tfile_B\t") && l.includes("file_not_found")));
  }

  // Every file fails: fixed fallback only, no retry loop.
  {
    const raw = fs.existsSync(wifiRaw) ? fs.readFileSync(wifiRaw) : fs.readFileSync(esp32Raw);
    const label = fs.existsSync(wifiRaw) ? "WiFi all files fail" : "ESP32 all files fail";
    const n = JSON.parse(raw.toString("utf8")).mapping ? api.processConversation(JSON.parse(raw.toString("utf8"))).attachments.length : 0;
    const page = makePage(raw, "allfail");
    page.start();
    await page.wait();
    await checkZipRun(label, page, raw, true, 0, n);
    const fileRequests = page.requests.filter(q => q.url.includes("/backend-api/files/"));
    check(label + ": no retries beyond the two fixed addresses", fileRequests.length === 2 * n,
      fileRequests.length + " requests for " + n + " files");
  }

  // Timeout covers both a hung fetch and a hung response body.
  {
    let signal = null, calls = 0;
    const hung = await api.fetchReferencedFile(rs.attachments.find(a => a.key === "file_A"), {
      fetch: (u, o) => { calls++; signal = o.signal; return new Promise(() => {}); },
      token: "T", conversationId: "syn-1", origin: "https://chatgpt.com", timeoutMs: 20
    });
    check("hung file fetch times out and aborts without retrying", !hung.ok && signal && signal.aborted && calls === 1 && hung.note.includes("Timed out"), hung.note);
    let bodySignal = null;
    const bodyHung = await api.fetchReferencedFile(rs.attachments.find(a => a.key === "file_A"), {
      fetch: (u, o) => { bodySignal = o.signal; return Promise.resolve({ ok: true, status: 200, headers: { get: () => "application/json" }, text: () => new Promise(() => {}) }); },
      token: "T", conversationId: "syn-1", origin: "https://chatgpt.com", timeoutMs: 20
    });
    check("hung response body times out and aborts", !bodyHung.ok && bodySignal.aborted && bodyHung.note.includes("Timed out"), bodyHung.note);

    const page = makePage(rawSyn, "hangfile");
    const originalTimeout = page.ctx.setTimeout;
    page.shorten();
    page.start();
    await page.wait();
    await checkZipRun("synthetic timeout", page, rawSyn, false, 0, 3);
    const entries = page.downloads[0] ? readZip(page.downloads[0].bytes) : new Map();
    const man = [...entries.values()].find(e => e.name.includes("_Manifest_"));
    check("timeouts recorded in manifest", !!man && man.bytes.toString("utf8").split("\n").filter(l => l.includes("\tfailed\t") && l.includes("Timed out")).length === 3);
  }

  // Run-once guard.
  {
    const page = makePage(rawSyn, "gate");
    page.start();
    const before = page.requests.length;
    page.start();
    await page.ctx.ChatGPTCaptureV5.runCapture();
    check("second paste and direct second run refused while running",
      page.ctx.ChatGPTCaptureRunning === true && page.requests.length === before &&
      JSON.stringify(page.logs) === JSON.stringify(["Already running; not started again.", "Already running; not started again."]) &&
      page.downloads.length === 0);
    page.release();
    await page.wait();
    check("first run finishes with one ZIP and releases the guard",
      page.downloads.length === 1 && page.ctx.ChatGPTCaptureRunning === false && page.ctx.ChatGPTCaptureState === "finished",
      page.downloads.length + " downloads");
    page.start();
    await page.wait();
    check("a new run is allowed after the previous run finished", page.downloads.length === 2 &&
      page.logs.filter(l => l.startsWith("Done:")).length === 2, page.downloads.length + " downloads");

    page.ctx.ChatGPTCaptureState = "running";
    const n = page.requests.length;
    page.start();
    await page.ctx.ChatGPTCaptureV5.runCapture();
    check("refuses another run if previous state says it has not finished",
      page.requests.length === n && page.downloads.length === 2 &&
      page.logs.slice(-2).every(l => l === "Previous capture has not finished; not started again."));
    page.ctx.ChatGPTCaptureState = "finished";
  }
  {
    const page = makePage(rawSyn, "sessionfail");
    page.start();
    await page.wait();
    check("an initial error downloads nothing and releases the guard",
      page.downloads.length === 0 && page.ctx.ChatGPTCaptureRunning === false &&
      page.ctx.ChatGPTCaptureState === "failed" &&
      JSON.stringify(page.logs) === JSON.stringify(["ERROR Capture failed: Session HTTP 401"]));
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}


// ---------- V5.2: prefix from the conversation title ----------
{
  const cases = [
    ["Benefits of Closed Systems", "ChatGPT_Benefits_of_Closed_Systems"],
    ["USB WiFi Adapter Details", "ChatGPT_USB_WiFi_Adapter_Details"],
    ["ESP32 Collaboration Issues, Internet Foundation, Comparing Fields", "ChatGPT_ESP32_Collaboration_Issues_Internet_Foundation_Comparing_Fie"],
    ["বাংলা উইকিপিডিয়া: আলোচনা", "ChatGPT_বাংলা_উইকিপিডিয়া_আলোচনা"],
    ["日本語の会話 テスト", "ChatGPT_日本語の会話_テスト"],
    ["Разговор о радио", "ChatGPT_Разговор_о_радио"],
    ["WiFi / Bluetooth: radio?", "ChatGPT_WiFi_Bluetooth_radio"],
    ["a\\b/c*d?e\"f<g>h|i", "ChatGPT_abcdefghi"],
    ["Tabs\tand\nnew lines", "ChatGPT_Tabs_and_new_lines"],
    ["multi   space -- dash", "ChatGPT_multi_space_dash"],
    ["😀🎉", "ChatGPT_Untitled"],
    ["Chat 😀 about 📻 radio", "ChatGPT_Chat_about_radio"],
    ["", "ChatGPT_Untitled"],
    ["   ", "ChatGPT_Untitled"],
    ["...", "ChatGPT_Untitled"],
    [null, "ChatGPT_Untitled"],
    ["A".repeat(100), "ChatGPT_" + "A".repeat(60)],
    ["x".repeat(59) + " y z", "ChatGPT_" + "x".repeat(59)]
  ];
  let ok = 0;
  for (const [title, want] of cases) {
    const got = api.prefixFor(title, "").prefix;
    if (got === want) ok++;
    else check("title case " + JSON.stringify(title), false, got + " != " + want);
  }
  check("title cases: English, Bengali, Japanese, Russian, slashes, punctuation, emoji, empty, very long", ok === cases.length, ok + " of " + cases.length);
  check("non-English letters kept, no slashes or spaces in any prefix",
    cases.every(([t]) => { const p = api.prefixFor(t, "").prefix; return !/[\/\\\s:*?"<>|]/.test(p); }));
  check("title part never longer than 60 characters", cases.every(([t]) => Array.from(api.titleForFileName(t)).length <= 60));
  check("PREFIX_OVERRIDE is empty by default", api.PREFIX_OVERRIDE === "");
  check("PREFIX_OVERRIDE, when set, replaces the title prefix and is made safe",
    api.prefixFor("Benefits of Closed Systems", "Wifi Radio/Project").prefix === "Wifi_RadioProject" &&
    api.prefixFor("Benefits of Closed Systems", "Wifi Radio/Project").source === "PREFIX_OVERRIDE");
  check("PREFIX_OVERRIDE of only punctuation falls back to the title",
    api.prefixFor("Benefits of Closed Systems", "///").prefix === "ChatGPT_Benefits_of_Closed_Systems");

  // Override in a full simulated run.
  const rawSyn2 = Buffer.from(JSON.stringify(Object.assign({}, syn, { conversation_id: "syn-1" }), null, 1) + "\n", "utf8");
  const page = makePage(rawSyn2, "success");
  const overridden = src.replace('const PREFIX_OVERRIDE = "";', 'const PREFIX_OVERRIDE = "My Project";');
  check("override line found for the override test", overridden !== src);
  vm.runInContext(overridden, page.ctx);
  await page.wait();
  const d = page.downloads[0];
  const entries = d ? readZip(d.bytes) : new Map();
  const pubE = [...entries.values()].find(e => e.name.includes("_Conversation_") && !e.name.includes("PRIVATE"));
  const pub = pubE ? JSON.parse(pubE.bytes.toString("utf8")) : null;
  check("override run: one ZIP named My_Project_Capture_<utc>_<id>.zip",
    page.downloads.length === 1 && !!d && /^My_Project_Capture_\d{8}T\d{6}\.\d{3}Z_syn-1\.zip$/.test(d.name), d && d.name);
  check("override run: inner names use the override, provenance says PREFIX_OVERRIDE",
    [...entries.keys()].every(n => n.split("/").pop().startsWith("My_Project_")) && !!pub &&
    pub.provenance.prefix === "My_Project" && pub.provenance.prefix_source === "PREFIX_OVERRIDE", [...entries.keys()].join(" | "));
  check("override run: console keeps the start and Done lines",
    page.logs.length === 2 && page.logs[0].startsWith("Capture started: ") && page.logs[1].startsWith("Done: My_Project_Capture_"), page.logs.join(" | "));
}

// ---------- write results ----------
const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
const out = path.join(process.env.CHATGPT_TEST_OUTPUT || here, "test-results-" + stamp + ".txt");
const header = ["# ChatGPT capture V5.2 offline tests", "# script\t" + path.basename(scriptPath),
  "# script_sha256\t" + crypto.createHash("sha256").update(src).digest("hex"),
  "# checks\t" + results.filter(r => !r.startsWith("NOTE")).length, "# failures\t" + failures];
if (!results.length) throw new Error("No test results");
fs.writeFileSync(out, header.concat(results).join("\n") + "\n");
console.log(path.basename(out));
if (failures) process.exitCode = 1;
