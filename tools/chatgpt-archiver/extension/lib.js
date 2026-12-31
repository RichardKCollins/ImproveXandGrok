// ChatGPT Conversation Archiver - shared logic (no DOM, no Chrome APIs).
// Loaded by the extension page, by the Node tests, and (as a copy) by nothing else.
// SPDX-License-Identifier: MIT
(function (root) {
  'use strict';

  const ORIGIN = 'https://chatgpt.com';
  const LIST_LIMIT = 100;
  const PROJECT_PAGE = 50;

  // ---------- small helpers ----------

  function pad(n) { return String(n).padStart(2, '0'); }

  function localDate(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function localStamp(d) {
    d = d || new Date();
    return localDate(d) + '-' + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds());
  }

  // Accepts unix seconds (number or numeric string) or an ISO string. Returns UTC ISO or ''.
  function toIsoUtc(v) {
    if (v === null || v === undefined || v === '') return '';
    let ms;
    if (typeof v === 'number') ms = v * 1000;
    else if (/^\d+(\.\d+)?$/.test(String(v).trim())) ms = Number(v) * 1000;
    else {
      let s = String(v).trim();
      // ChatGPT list times sometimes lack a zone; they are UTC.
      if (/^\d{4}-\d\d-\d\dT[\d:.]+$/.test(s)) s += 'Z';
      ms = Date.parse(s);
    }
    if (!Number.isFinite(ms)) return '';
    return new Date(ms).toISOString().replace('.000Z', 'Z');
  }

  function utcDateOf(v) {
    const iso = toIsoUtc(v);
    return iso ? iso.slice(0, 10) : 'undated';
  }

  const te = new TextEncoder();
  function byteLen(s) { return te.encode(s).length; }

  // Make one safe path segment. Keeps commas, parentheses and all letters
  // (Bengali included). Removes path separators, control characters and
  // characters Chrome or Windows refuse. Limits length in UTF-8 bytes.
  function sanitizeSegment(name, maxBytes) {
    maxBytes = maxBytes || 150;
    let s = String(name === null || name === undefined ? '' : name);
    try { s = s.normalize('NFC'); } catch (e) { /* keep */ }
    s = s.replace(/[\u0000-\u001f\u007f-\u009f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '');
    s = s.replace(/[\/\\:*?"<>|]/g, '_');
    s = s.replace(/\s+/g, ' ').trim();
    s = s.replace(/^[.\s]+/, '').replace(/[.\s]+$/, '');
    if (/^(con|prn|aux|nul|com\d|lpt\d)$/i.test(s)) s = '_' + s;
    if (byteLen(s) > maxBytes) {
      // keep extension if short
      const m = /\.[A-Za-z0-9]{1,8}$/.exec(s);
      const ext = m ? m[0] : '';
      let base = ext ? s.slice(0, -ext.length) : s;
      const budget = maxBytes - byteLen(ext);
      let out = '';
      for (const ch of base) {
        if (byteLen(out + ch) > budget) break;
        out += ch;
      }
      s = out.replace(/[.\s]+$/, '') + ext;
    }
    return s || 'unnamed';
  }

  function tsvCell(v) {
    if (v === null || v === undefined) return '';
    return String(v).replace(/\\/g, '\\\\').replace(/\t/g, '\\t').replace(/\r/g, '\\r').replace(/\n/g, '\\n');
  }

  function tsvUncell(v) {
    return String(v).replace(/\\(\\|t|r|n)/g, (m, c) => ({ '\\': '\\', t: '\t', r: '\r', n: '\n' }[c]));
  }

  function tsvLine(arr) { return arr.map(tsvCell).join('\t'); }

  async function sha256Hex(buf) {
    const h = await crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(h)).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  function b64FromBytes(bytes) {
    let s = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      s += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(s);
  }

  function accountIdFromToken(token) {
    try {
      const part = token.split('.')[1];
      const json = JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((part.length + 3) % 4)));
      const auth = json['https://api.openai.com/auth'];
      return (auth && auth.chatgpt_account_id) || null;
    } catch (e) { return null; }
  }

  class StopRequested extends Error { constructor() { super('Stopped by user'); this.name = 'StopRequested'; } }
  class FatalError extends Error { constructor(msg) { super(msg); this.name = 'FatalError'; } }
  class HttpError extends Error {
    constructor(status, url, detail) {
      super('HTTP ' + status + (detail ? ' ' + detail : ''));
      this.name = 'HttpError'; this.status = status; this.url = url;
    }
  }

  // ---------- HTTP client with token, throttle and backoff ----------

  class Client {
    constructor(opts) {
      opts = opts || {};
      this.fetch = opts.fetch || ((...a) => fetch(...a));
      this.sleep = opts.sleep || ((ms) => new Promise(r => setTimeout(r, ms)));
      this.now = opts.now || (() => Date.now());
      this.log = opts.log || (() => {});
      this.shouldStop = opts.shouldStop || (() => false);
      this.gapMs = opts.gapMs === undefined ? 1500 : opts.gapMs;
      this.maxRetries = opts.maxRetries === undefined ? 6 : opts.maxRetries;
      this.token = null;
      this.tokenAt = 0;
      this.accountId = null;
      this.lastRequest = 0;
      this.requests = 0;
    }

    checkStop() { if (this.shouldStop()) throw new StopRequested(); }

    async wait(ms) {
      // sleep in slices so Stop reacts quickly
      const end = this.now() + ms;
      while (this.now() < end) {
        this.checkStop();
        await this.sleep(Math.min(500, end - this.now()));
      }
      this.checkStop();
    }

    async refreshToken() {
      const r = await this.fetch(ORIGIN + '/api/auth/session', { credentials: 'include', cache: 'no-store' });
      if (!r.ok) throw new FatalError('Could not read the ChatGPT sign-in session (HTTP ' + r.status + '). Open chatgpt.com and sign in.');
      const s = await r.json();
      if (!s || !s.accessToken) throw new FatalError('Not signed in to ChatGPT in this browser. Open chatgpt.com, sign in, and try again.');
      this.token = s.accessToken;
      this.tokenAt = this.now();
      this.accountId = accountIdFromToken(this.token);
      return this.token;
    }

    async getToken() {
      // refresh at least every 20 minutes, and on demand after 401
      if (!this.token || this.now() - this.tokenAt > 20 * 60 * 1000) await this.refreshToken();
      return this.token;
    }

    retryAfterMs(resp, attempt) {
      const h = resp && resp.headers && resp.headers.get ? resp.headers.get('retry-after') : null;
      if (h) {
        const t = h.trim();
        if (/^\d+(\.\d+)?$/.test(t)) return Math.min(Number(t) * 1000, 15 * 60 * 1000);
        const d = Date.parse(t);
        if (Number.isFinite(d) && d > this.now()) return Math.min(d - this.now(), 15 * 60 * 1000);
      }
      return Math.min(5000 * Math.pow(2, attempt), 5 * 60 * 1000);
    }

    // GET a chatgpt.com URL and return the Response. Retries 429, 5xx and network errors.
    async get(url, opt) {
      opt = opt || {};
      let refreshed = false;
      for (let attempt = 0; ; attempt++) {
        this.checkStop();
        const since = this.now() - this.lastRequest;
        if (this.lastRequest && since < this.gapMs) await this.wait(this.gapMs - since);
        const token = opt.noAuth ? null : await this.getToken();
        const headers = {};
        if (token) {
          headers['Authorization'] = 'Bearer ' + token;
          if (this.accountId) headers['ChatGPT-Account-Id'] = this.accountId;
        }
        let resp;
        try {
          this.lastRequest = this.now();
          this.requests++;
          resp = await this.fetch(url, { headers, credentials: opt.credentials || 'include', cache: 'no-store' });
        } catch (e) {
          if (attempt >= this.maxRetries) throw new Error('Network error: ' + (e && e.message || e));
          const w = Math.min(5000 * Math.pow(2, attempt), 5 * 60 * 1000);
          this.log('Network error, waiting ' + Math.round(w / 1000) + ' s before retry ' + (attempt + 1));
          await this.wait(w);
          continue;
        }
        if (resp.ok) return resp;
        if (resp.status === 401 && !opt.noAuth && !refreshed) {
          refreshed = true;
          this.log('Sign-in token refused (401); refreshing it');
          this.token = null;
          continue;
        }
        if ((resp.status === 429 || resp.status >= 500) && attempt < this.maxRetries) {
          const w = this.retryAfterMs(resp, attempt);
          this.log('HTTP ' + resp.status + ', waiting ' + Math.round(w / 1000) + ' s before retry ' + (attempt + 1));
          await this.wait(w);
          continue;
        }
        let detail = '';
        try { detail = (await resp.clone().text()).slice(0, 200).replace(/\s+/g, ' '); } catch (e) { /* ignore */ }
        throw new HttpError(resp.status, url, detail);
      }
    }

    async getJson(url) {
      const r = await this.get(url);
      const text = await r.text();
      try { return JSON.parse(text); }
      catch (e) { throw new Error('Response was not JSON (perhaps a sign-in or check page): ' + text.slice(0, 80).replace(/\s+/g, ' ')); }
    }
  }

  // ---------- Step 1: index ----------

  function listItemTime(it, key) { return toIsoUtc(it[key]); }

  async function buildIndex(client, opts) {
    opts = opts || {};
    const progress = opts.progress || (() => {});
    const rows = new Map(); // id -> row
    const failures = [];
    const counts = { active_list: 0, archived_list: 0, projects: 0, project_lists: 0, duplicates: 0 };

    function add(it, source, archivedGuess, gizmo) {
      if (!it || typeof it.id !== 'string' || !it.id) return false;
      const prev = rows.get(it.id);
      if (prev) {
        counts.duplicates++;
        if (!prev.list_source.split(';').includes(source)) prev.list_source += ';' + source;
        if (!prev.gizmo_id && (it.gizmo_id || gizmo)) prev.gizmo_id = it.gizmo_id || gizmo;
        if (prev.is_archived === '' && typeof it.is_archived === 'boolean') prev.is_archived = String(it.is_archived);
        if (!prev.create_time && it.create_time) prev.create_time = listItemTime(it, 'create_time');
        return false;
      }
      rows.set(it.id, {
        conversation_id: it.id,
        title: it.title || '',
        create_time: listItemTime(it, 'create_time'),
        update_time: listItemTime(it, 'update_time'),
        is_archived: typeof it.is_archived === 'boolean' ? String(it.is_archived) : (archivedGuess === null ? '' : String(archivedGuess)),
        gizmo_id: it.gizmo_id || gizmo || '',
        list_source: source,
      });
      return true;
    }

    // main lists: active and archived
    for (const archived of [false, true]) {
      const source = archived ? 'archived_list' : 'active_list';
      let offset = 0;
      const seen = new Set();
      for (let page = 0; page < 10000; page++) {
        const url = ORIGIN + '/backend-api/conversations?offset=' + offset + '&limit=' + LIST_LIMIT + '&order=updated&is_archived=' + archived;
        let data;
        try { data = await client.getJson(url); }
        catch (e) {
          if (e instanceof StopRequested || e instanceof FatalError) throw e;
          failures.push({ step: 'index', conversation_id: '', item: source + ' offset ' + offset, reason: e.message });
          break;
        }
        const items = Array.isArray(data.items) ? data.items : null;
        if (!items) {
          failures.push({ step: 'index', conversation_id: '', item: source + ' offset ' + offset, reason: 'List response had no items array' });
          break;
        }
        let fresh = 0;
        for (const it of items) {
          if (it && it.id && !seen.has(it.id)) { seen.add(it.id); fresh++; }
          add(it, source, archived, '');
        }
        counts[source] = seen.size;
        progress({ phase: 'index', source, found: rows.size, detail: source + ': ' + seen.size + (data.total !== null && data.total !== undefined ? ' (server total ' + data.total + ')' : '') });
        if (items.length === 0) break;
        if (fresh === 0) {
          failures.push({ step: 'index', conversation_id: '', item: source + ' offset ' + offset, reason: 'List did not advance (same conversations again)' });
          break;
        }
        offset += items.length;
        if (typeof data.total === 'number' && offset >= data.total) break;
      }
    }

    // projects
    const projects = [];
    if (opts.projects !== false) {
      let cursor = null;
      const seenC = new Set();
      for (let page = 0; page < 1000; page++) {
        let url = ORIGIN + '/backend-api/gizmos/snorlax/sidebar?conversations_per_gizmo=0';
        if (cursor !== null) url += '&cursor=' + encodeURIComponent(cursor);
        let data;
        try { data = await client.getJson(url); }
        catch (e) {
          if (e instanceof StopRequested || e instanceof FatalError) throw e;
          failures.push({ step: 'index', conversation_id: '', item: 'project list', reason: e.message });
          break;
        }
        for (const item of data.items || []) {
          const g = item && item.gizmo && (item.gizmo.gizmo || item.gizmo);
          if (g && g.id && !projects.some(p => p.id === g.id)) projects.push({ id: g.id, name: (g.display && g.display.name) || '' });
        }
        const next = data.cursor === undefined ? null : data.cursor;
        if (next === null || next === '') break;
        if (seenC.has(String(next))) {
          failures.push({ step: 'index', conversation_id: '', item: 'project list', reason: 'Repeated project list cursor' });
          break;
        }
        seenC.add(String(next));
        cursor = next;
      }
      counts.projects = projects.length;
      progress({ phase: 'index', source: 'projects', found: rows.size, detail: 'Projects found: ' + projects.length });

      for (const p of projects) {
        let cursor2 = '0';
        const seen2 = new Set();
        const ids = new Set();
        for (let page = 0; page < 10000; page++) {
          const url = ORIGIN + '/backend-api/gizmos/' + encodeURIComponent(p.id) + '/conversations?cursor=' + encodeURIComponent(cursor2) + '&limit=' + PROJECT_PAGE;
          let data;
          try { data = await client.getJson(url); }
          catch (e) {
            if (e instanceof StopRequested || e instanceof FatalError) throw e;
            failures.push({ step: 'index', conversation_id: '', item: 'project ' + p.id + ' (' + p.name + ')', reason: e.message });
            break;
          }
          const items = Array.isArray(data.items) ? data.items : [];
          for (const it of items) { if (it && it.id) ids.add(it.id); add(it, 'project_list', null, p.id); }
          const next = data.cursor === undefined || data.cursor === null || data.cursor === '' ? null : String(data.cursor);
          if (items.length === 0 || next === null) break;
          if (seen2.has(next)) {
            failures.push({ step: 'index', conversation_id: '', item: 'project ' + p.id, reason: 'Repeated project conversation cursor' });
            break;
          }
          seen2.add(next);
          cursor2 = next;
        }
        counts.project_lists += ids.size;
        progress({ phase: 'index', source: 'project', found: rows.size, detail: 'Project "' + p.name + '": ' + ids.size + ' conversations' });
      }
    }

    const list = Array.from(rows.values());
    return { rows: list, failures, counts, projects };
  }

  const INDEX_COLUMNS = ['conversation_id', 'title', 'create_time', 'update_time', 'is_archived', 'gizmo_id', 'list_source'];

  function indexToTsv(index, meta) {
    meta = meta || {};
    const lines = [];
    lines.push('# chatgpt-conversation-index');
    lines.push('# created_local\t' + (meta.created || ''));
    lines.push('# source\thttps://chatgpt.com backend-api lists: active, archived (is_archived=true), projects');
    lines.push('# times\tUTC ISO 8601');
    lines.push('# rows\t' + index.rows.length);
    const c = index.counts || {};
    lines.push('# counts\tactive_list=' + (c.active_list || 0) + '\tarchived_list=' + (c.archived_list || 0) + '\tprojects=' + (c.projects || 0) + '\tproject_list_entries=' + (c.project_lists || 0));
    lines.push('# failures\t' + (index.failures ? index.failures.length : 0));
    lines.push('# columns\t' + INDEX_COLUMNS.join('\t'));
    lines.push(INDEX_COLUMNS.join('\t'));
    for (const r of index.rows) lines.push(tsvLine(INDEX_COLUMNS.map(k => r[k])));
    return lines.join('\n') + '\n';
  }

  function parseIndexTsv(text) {
    const lines = String(text).replace(/^\uFEFF/, '').split(/\r?\n/);
    let header = null;
    const rows = [];
    for (const line of lines) {
      if (!line || line.startsWith('#')) continue;
      const cells = line.split('\t');
      if (!header) {
        header = cells;
        if (!header.includes('conversation_id')) throw new Error('Not an index file: no conversation_id column');
        continue;
      }
      const r = {};
      header.forEach((h, i) => { r[h] = tsvUncell(cells[i] === undefined ? '' : cells[i]); });
      if (r.conversation_id) rows.push(r);
    }
    if (!header) throw new Error('Not an index file: empty');
    return rows;
  }

  // ---------- files referenced by a conversation ----------

  const POINTER = /^(?:sediment|file-service):\/\/(.+)$/;
  const SANDBOX = /sandbox:(\/mnt\/data\/[^\s)\]"'<>\\]+)/g;

  function fileIdFromPointer(p) {
    if (typeof p !== 'string') return null;
    const m = POINTER.exec(p);
    // Shared copies add ?shared_conversation_id=...; the id is the part before ? or #.
    return m ? m[1].split(/[?#]/)[0] : null;
  }

  // Returns { files: [...], sandbox: [...] }.
  // files: { key, file_id, name, size, mime_type, sources:Set, message_ids:Set }
  // sandbox: { key, path, name, message_ids:[] } for generated files with no file id.
  function extractFiles(conv) {
    const files = new Map();
    const sandbox = new Map();
    const mapping = (conv && conv.mapping) || {};

    function addFile(id, info, source, messageId) {
      if (!id || typeof id !== 'string') return;
      let f = files.get(id);
      if (!f) {
        f = { key: id, file_id: id, name: '', size: null, mime_type: '', sources: new Set(), message_ids: new Set() };
        files.set(id, f);
      }
      if (!f.name && info && info.name) f.name = info.name;
      if (f.size === null && info && typeof info.size === 'number') f.size = info.size;
      if (f.size === null && info && typeof info.size_bytes === 'number') f.size = info.size_bytes;
      if (!f.mime_type && info && info.mime_type) f.mime_type = info.mime_type;
      f.sources.add(source);
      if (messageId) f.message_ids.add(messageId);
    }

    function walk(o, messageId, role, path) {
      if (!o || typeof o !== 'object') return;
      if (Array.isArray(o)) { for (const v of o) walk(v, messageId, role, path); return; }
      if (typeof o.asset_pointer === 'string') {
        const id = fileIdFromPointer(o.asset_pointer);
        if (id) addFile(id, o, 'asset_pointer', messageId);
      }
      if (typeof o.audio_asset_pointer === 'string') {
        const id = fileIdFromPointer(o.audio_asset_pointer);
        if (id) addFile(id, o, 'audio_asset_pointer', messageId);
      }
      if (o.audio_asset_pointer && typeof o.audio_asset_pointer === 'object' && typeof o.audio_asset_pointer.asset_pointer === 'string') {
        const id = fileIdFromPointer(o.audio_asset_pointer.asset_pointer);
        if (id) addFile(id, o.audio_asset_pointer, 'audio_asset_pointer', messageId);
      }
      for (const k of Object.keys(o)) {
        const v = o[k];
        if (typeof v === 'string' && v.includes('sandbox:/mnt/data/') && role === 'assistant' && !path.includes('validationWarnings')) {
          for (const m of v.matchAll(SANDBOX)) {
            let p = m[1];
            try { p = decodeURIComponent(p); } catch (e) { /* keep */ }
            const name = p.split('/').pop();
            const key = 'sandbox:' + messageId + ':' + p;
            if (!sandbox.has(key)) sandbox.set(key, { key, path: p, name, message_ids: [messageId] });
          }
        } else if (v && typeof v === 'object') {
          walk(v, messageId, role, path + '.' + k);
        }
      }
    }

    for (const nodeId of Object.keys(mapping)) {
      const node = mapping[nodeId];
      const msg = node && node.message;
      if (!msg) continue;
      const mid = msg.id || nodeId;
      const role = msg.author && msg.author.role;
      const md = msg.metadata || {};
      for (const a of md.attachments || []) {
        if (a && a.id) addFile(a.id, a, 'attachment', mid);
      }
      for (const cr of md.content_references || []) {
        if (cr && cr.type === 'file' && typeof cr.id === 'string' && /^file[-_]/.test(cr.id)) addFile(cr.id, cr, 'content_reference_file', mid);
      }
      walk(msg.content, mid, role, 'content');
      const mdCopy = Object.assign({}, md);
      delete mdCopy.attachments;
      delete mdCopy.content_references;
      walk(mdCopy, mid, role, 'metadata');
    }

    // A sandbox link whose file name matches a file already known by id is the same file.
    const names = new Set(Array.from(files.values()).map(f => f.name).filter(Boolean));
    const sb = [];
    const seenPath = new Set();
    for (const s of sandbox.values()) {
      if (names.has(s.name)) continue;
      const k = s.path;
      if (seenPath.has(k)) {
        // same path written by a later reply may be a different file; keep per message
      }
      seenPath.add(k);
      sb.push(s);
    }
    return { files: Array.from(files.values()), sandbox: sb };
  }

  function conversationFileName(conv, id, indexRow) {
    const created = (conv && conv.create_time) || (indexRow && indexRow.create_time) || '';
    return utcDateOf(created) + '_' + sanitizeSegment(id, 80) + '.json';
  }

  function attachmentPath(conversationId, key, name) {
    const safeKey = sanitizeSegment(String(key).replace(/^sandbox:/, 'sandbox_'), 120);
    const safeName = sanitizeSegment(name || '', 140);
    return 'files/' + sanitizeSegment(conversationId, 80) + '/' + safeKey + '_' + (name ? safeName : 'unnamed');
  }

  // Count nodes, messages, roles and branch points. Raw JSON is never changed.
  function conversationStats(conv) {
    const mapping = (conv && conv.mapping) || {};
    const st = { nodes: 0, messages: 0, user: 0, assistant: 0, tool: 0, system: 0, branch_points: 0, hidden: 0 };
    for (const k of Object.keys(mapping)) {
      const n = mapping[k];
      st.nodes++;
      if (Array.isArray(n.children) && n.children.length > 1) st.branch_points++;
      const m = n.message;
      if (!m) continue;
      st.messages++;
      const r = m.author && m.author.role;
      if (r in st) st[r]++;
      if (m.metadata && m.metadata.is_visually_hidden_from_conversation) st.hidden++;
    }
    return st;
  }

  // ---------- Step 2: save ----------

  const MANIFEST_COLUMNS = ['time_utc', 'kind', 'conversation_id', 'item_id', 'name', 'relative_path', 'bytes', 'sha256', 'expected_bytes', 'status', 'note'];
  const FAILURE_COLUMNS = ['time_utc', 'step', 'conversation_id', 'item', 'reason'];
  const STATE_COLUMNS = ['conversation_id', 'index_update_time', 'conversation_update_time', 'json_path', 'json_sha256', 'json_bytes', 'files_total', 'files_saved', 'files_failed', 'status', 'saved_at_utc'];

  function newState(folder) {
    return { folder, conversations: {}, files: {}, runs: [] };
  }

  function stateToTsv(state) {
    const lines = ['# chatgpt-archive-state (used to resume; safe to keep)', STATE_COLUMNS.join('\t')];
    for (const id of Object.keys(state.conversations).sort()) {
      const c = state.conversations[id];
      lines.push(tsvLine(STATE_COLUMNS.map(k => c[k])));
    }
    return lines.join('\n') + '\n';
  }

  class Archiver {
    // io: {
    //   save(relativePath, bytesOrString, mime) -> Promise<void>   writes into the archive folder
    //   exists(relativePath) -> Promise<boolean>
    //   readText(relativePath) -> Promise<string|null>
    // }
    constructor(client, io, opts) {
      opts = opts || {};
      this.client = client;
      this.io = io;
      this.progress = opts.progress || (() => {});
      this.nowIso = opts.nowIso || (() => new Date().toISOString().replace(/\.\d+Z$/, 'Z'));
      this.conversationGapMs = opts.conversationGapMs === undefined ? 3000 : opts.conversationGapMs;
      this.runStamp = opts.runStamp || localStamp();
      this.manifest = [];
      this.failures = [];
      this.summary = { total: 0, saved: 0, resaved_updated: 0, skipped_unchanged: 0, failed: 0, files_saved: 0, files_failed: 0, files_skipped: 0, bytes: 0, stopped: false };
    }

    manifestRow(row) {
      this.manifest.push(Object.assign({ time_utc: this.nowIso() }, row));
    }

    fail(step, conversation_id, item, reason) {
      this.failures.push({ time_utc: this.nowIso(), step, conversation_id, item, reason: String(reason) });
    }

    manifestTsv() {
      return ['# chatgpt-archive-manifest run ' + this.runStamp, MANIFEST_COLUMNS.join('\t')]
        .concat(this.manifest.map(r => tsvLine(MANIFEST_COLUMNS.map(k => r[k])))).join('\n') + '\n';
    }

    failuresTsv() {
      return ['# chatgpt-archive-failures run ' + this.runStamp, '# failures\t' + this.failures.length, FAILURE_COLUMNS.join('\t')]
        .concat(this.failures.map(r => tsvLine(FAILURE_COLUMNS.map(k => r[k])))).join('\n') + '\n';
    }

    async writeRunFiles(state) {
      await this.io.save('manifest-' + this.runStamp + '.tsv', this.manifestTsv(), 'text/tab-separated-values');
      await this.io.save('failures-' + this.runStamp + '.tsv', this.failuresTsv(), 'text/tab-separated-values');
      await this.io.save('state/archive-state.tsv', stateToTsv(state), 'text/tab-separated-values');
      await this.io.save('state/archive-state.json', JSON.stringify(state, null, 1), 'application/json');
    }

    async fetchFileById(fileId, conversationId) {
      const q = '?conversation_id=' + encodeURIComponent(conversationId) + '&inline=false';
      const urls = [
        ORIGIN + '/backend-api/files/download/' + encodeURIComponent(fileId) + q,
        ORIGIN + '/backend-api/files/' + encodeURIComponent(fileId) + '/download',
      ];
      const errors = [];
      for (const u of urls) {
        let meta;
        try { meta = await this.client.getJson(u); }
        catch (e) {
          if (e instanceof StopRequested || e instanceof FatalError) throw e;
          errors.push(u.replace(ORIGIN, '') + ': ' + e.message);
          continue;
        }
        if (!meta || meta.status === 'error' || !(meta.download_url || meta.url)) {
          errors.push(u.replace(ORIGIN, '') + ': ' + ((meta && (meta.error_message || meta.error_code)) || 'no download_url'));
          continue;
        }
        const bytes = await this.fetchBytes(meta.download_url || meta.url);
        return { bytes, name: meta.file_name || '' };
      }
      throw new Error(errors.join(' | '));
    }

    async fetchSandbox(conversationId, messageId, path) {
      const u = ORIGIN + '/backend-api/conversation/' + encodeURIComponent(conversationId) + '/interpreter/download?message_id=' + encodeURIComponent(messageId) + '&sandbox_path=' + encodeURIComponent(path);
      const r = await this.client.get(u);
      const ct = r.headers.get('content-type') || '';
      if (ct.includes('application/json')) {
        const j = await r.json();
        if (!(j.download_url || j.url)) throw new Error('no download_url' + (j.error_code ? ' (' + j.error_code + ')' : ''));
        return { bytes: await this.fetchBytes(j.download_url || j.url), name: j.file_name || '' };
      }
      return { bytes: new Uint8Array(await r.arrayBuffer()), name: '' };
    }

    async fetchBytes(url) {
      const abs = new URL(url, ORIGIN).href;
      const sameOrigin = abs.startsWith(ORIGIN + '/');
      // Signed storage URLs need no token; same-origin URLs do.
      const r = await this.client.get(abs, sameOrigin ? {} : { noAuth: true, credentials: 'omit' });
      return new Uint8Array(await r.arrayBuffer());
    }

    async saveOneFile(state, conversationId, f) {
      const key = f.key;
      const prev = state.files[conversationId + '\t' + key];
      if (prev && prev.status === 'saved' && await this.io.exists(prev.relative_path)) {
        this.summary.files_skipped++;
        return { status: 'skipped' };
      }
      let got;
      try {
        if (f.sandbox) got = await this.fetchSandbox(conversationId, f.message_ids[0], f.path);
        else got = await this.fetchFileById(f.file_id, conversationId);
      } catch (e) {
        if (e instanceof StopRequested || e instanceof FatalError) throw e;
        const reason = e.message;
        this.summary.files_failed++;
        this.fail('file', conversationId, key + (f.name ? ' ' + f.name : ''), reason);
        this.manifestRow({ kind: f.sandbox ? 'generated_file' : 'file', conversation_id: conversationId, item_id: key, name: f.name || '', relative_path: '', bytes: '', sha256: '', expected_bytes: f.size === null || f.size === undefined ? '' : f.size, status: 'failed', note: reason });
        state.files[conversationId + '\t' + key] = { status: 'failed', relative_path: '' };
        return { status: 'failed' };
      }
      const name = f.name || got.name || '';
      const rel = attachmentPath(conversationId, key, name);
      const sha = await sha256Hex(got.bytes);
      await this.io.save(rel, got.bytes, 'application/octet-stream');
      const expected = (f.size === null || f.size === undefined) ? '' : f.size;
      const note = (expected !== '' && expected !== got.bytes.length) ? 'size differs from conversation record' : '';
      this.summary.files_saved++;
      this.summary.bytes += got.bytes.length;
      this.manifestRow({ kind: f.sandbox ? 'generated_file' : 'file', conversation_id: conversationId, item_id: key, name, relative_path: rel, bytes: got.bytes.length, sha256: sha, expected_bytes: expected, status: 'saved', note: note || Array.from(f.sources || []).join(';') });
      state.files[conversationId + '\t' + key] = { status: 'saved', relative_path: rel, sha256: sha, bytes: got.bytes.length };
      return { status: 'saved' };
    }

    // rows: parsed index rows. state: persisted state (modified in place).
    async saveAll(rows, state, opts) {
      opts = opts || {};
      const s = this.summary;
      s.total = rows.length;
      let i = 0;
      try {
        for (const row of rows) {
          i++;
          this.client.checkStop();
          const id = row.conversation_id;
          const prev = state.conversations[id];
          const label = i + ' of ' + rows.length;
          if (prev && prev.status === 'complete' && prev.index_update_time === (row.update_time || '') && await this.io.exists(prev.json_path)) {
            // also make sure no file of it is marked failed
            const anyFailed = Object.keys(state.files).some(k => k.startsWith(id + '\t') && state.files[k].status !== 'saved');
            if (!anyFailed) {
              s.skipped_unchanged++;
              this.progress({ phase: 'save', done: i, total: rows.length, summary: s, detail: label + ': unchanged, already saved' });
              continue;
            }
          }
          const updating = !!(prev && prev.status);
          this.progress({ phase: 'save', done: i - 1, total: rows.length, summary: s, detail: label + ': reading conversation' });
          let text, conv;
          try {
            const r = await this.client.get(ORIGIN + '/backend-api/conversation/' + encodeURIComponent(id));
            text = await r.text();
            conv = JSON.parse(text);
            if (!conv || typeof conv !== 'object' || !conv.mapping) throw new Error('Response has no mapping (not a conversation)');
          } catch (e) {
            if (e instanceof StopRequested || e instanceof FatalError) throw e;
            s.failed++;
            this.fail('conversation', id, row.title || '', e.message);
            this.manifestRow({ kind: 'conversation', conversation_id: id, item_id: id, name: row.title || '', relative_path: '', bytes: '', sha256: '', expected_bytes: '', status: 'failed', note: e.message });
            state.conversations[id] = Object.assign({}, prev || {}, { conversation_id: id, index_update_time: prev ? prev.index_update_time : '', status: prev && prev.json_path ? prev.status : 'failed' });
            if (!(prev && prev.json_path)) state.conversations[id].index_update_time = '';
            await this.writeRunFiles(state);
            continue;
          }
          const rel = 'conversations/' + conversationFileName(conv, id, row);
          const bytes = te.encode(text);
          const sha = await sha256Hex(bytes);
          await this.io.save(rel, text, 'application/json');
          s.bytes += bytes.length;
          if (updating && prev.json_path) s.resaved_updated++; else s.saved++;
          this.manifestRow({ kind: 'conversation', conversation_id: id, item_id: id, name: conv.title || row.title || '', relative_path: rel, bytes: bytes.length, sha256: sha, expected_bytes: '', status: updating && prev.json_path ? 'resaved' : 'saved', note: '' });

          const ex = extractFiles(conv);
          const all = ex.files.concat(ex.sandbox.map(x => Object.assign({ sandbox: true, file_id: '', size: null, sources: new Set(['sandbox_link']) }, x)));
          let ok = 0, bad = 0;
          for (const f of all) {
            this.client.checkStop();
            this.progress({ phase: 'save', done: i - 1, total: rows.length, summary: s, detail: label + ': file ' + (ok + bad + 1) + ' of ' + all.length });
            const res = await this.saveOneFile(state, id, f);
            if (res.status === 'failed') bad++; else ok++;
          }
          state.conversations[id] = {
            conversation_id: id,
            index_update_time: row.update_time || '',
            conversation_update_time: toIsoUtc(conv.update_time),
            json_path: rel,
            json_sha256: sha,
            json_bytes: bytes.length,
            files_total: all.length,
            files_saved: ok,
            files_failed: bad,
            status: bad ? 'files_incomplete' : 'complete',
            saved_at_utc: this.nowIso(),
          };
          await this.writeRunFiles(state);
          this.progress({ phase: 'save', done: i, total: rows.length, summary: s, detail: label + ': saved' + (all.length ? ', files ' + ok + ' of ' + all.length : '') });
          if (this.conversationGapMs) await this.client.wait(this.conversationGapMs);
        }
      } catch (e) {
        if (e instanceof StopRequested) s.stopped = true;
        else {
          this.fail('run', '', '', e.message);
          s.stopped = true;
          s.fatal = e.message;
        }
      }
      await this.writeRunFiles(state);
      const sum = ['# chatgpt-archive-run-summary ' + this.runStamp,
        'conversations_in_index\t' + s.total,
        'saved_new\t' + s.saved,
        'resaved_changed_or_retried\t' + s.resaved_updated,
        'skipped_unchanged\t' + s.skipped_unchanged,
        'conversations_failed\t' + s.failed,
        'files_saved\t' + s.files_saved,
        'files_already_saved\t' + s.files_skipped,
        'files_failed\t' + s.files_failed,
        'bytes_written\t' + s.bytes,
        'failures_logged\t' + this.failures.length,
        'stopped_early\t' + (s.stopped ? 'yes' : 'no'),
        'note\t' + (s.fatal || ''),
      ].join('\n') + '\n';
      await this.io.save('run-summary-' + this.runStamp + '.txt', sum, 'text/plain');
      return s;
    }
  }

  root.ChatGPTArchiverLib = {
    ORIGIN, Client, Archiver, StopRequested, FatalError, HttpError,
    buildIndex, indexToTsv, parseIndexTsv, extractFiles, conversationStats,
    sanitizeSegment, attachmentPath, conversationFileName, toIsoUtc, utcDateOf,
    sha256Hex, b64FromBytes, tsvCell, newState, stateToTsv, localDate, localStamp,
    accountIdFromToken, INDEX_COLUMNS,
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
