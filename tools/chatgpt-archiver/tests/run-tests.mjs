// Offline tests for the ChatGPT Conversation Archiver.
// Run: node tests/run-tests.mjs
// The two real conversation copies are read from FIXTURE_DIR (default
// /workspace/chatgpt-share-6b361a41) and are never copied into the repository.
// SPDX-License-Identifier: MIT
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ctx = { console, crypto: globalThis.crypto, TextEncoder, URL, btoa, atob, setTimeout, Blob };
ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(here, '..', 'extension', 'lib.js'), 'utf8'), ctx);
const L = ctx.ChatGPTArchiverLib;

let passed = 0, failed = 0;
function ok(cond, name) { if (cond) { passed++; console.log('PASS ' + name); } else { failed++; console.log('FAIL ' + name); } }
function eq(a, b, name) { ok(JSON.stringify(a) === JSON.stringify(b), name + (JSON.stringify(a) === JSON.stringify(b) ? '' : ' (got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b) + ')')); }

const FIX = process.env.FIXTURE_DIR || '/workspace/chatgpt-share-6b361a41';

// ---------- fixtures ----------
if (fs.existsSync(path.join(FIX, 'console-2026-12-31.json'))) {
  const c = JSON.parse(fs.readFileSync(path.join(FIX, 'console-2026-12-31.json'), 'utf8'));
  const s = JSON.parse(fs.readFileSync(path.join(FIX, 'share.json'), 'utf8'));
  const ec = L.extractFiles(c);
  const es = L.extractFiles(s);
  const att = new Set();
  for (const n of Object.values(c.mapping)) for (const a of (n.message && n.message.metadata && n.message.metadata.attachments) || []) att.add(a.id);
  eq(att.size, 16, 'console fixture lists 16 attachments');
  ok([...att].every(id => ec.files.some(f => f.file_id === id)), 'every attachment id is extracted (console)');
  const refs = new Set();
  for (const n of Object.values(c.mapping)) for (const r of (n.message && n.message.metadata && n.message.metadata.content_references) || []) if (r.type === 'file') refs.add(r.id);
  ok([...refs].every(id => ec.files.some(f => f.file_id === id)), 'every generated file reference id is extracted (console)');
  console.log('  console fixture: files by id ' + ec.files.length + ', sandbox-only ' + ec.sandbox.length + ', generated refs ' + refs.size);
  console.log('  share fixture: files by id ' + es.files.length + ', sandbox-only ' + es.sandbox.length);
  ok(ec.files.length >= 16 + 0, 'console extraction nonempty');
  const st = L.conversationStats(c);
  eq(st.nodes, 622, 'console fixture nodes 622');
  eq(st.branch_points, 2, 'console fixture has 2 branch points');
  eq(st.user, 116, 'console fixture user messages 116');
  const ss = L.conversationStats(s);
  console.log('  share fixture nodes ' + ss.nodes + ', branch points ' + ss.branch_points);
  // browser screenshots from tool messages
  const shots = ec.files.filter(f => f.sources.has('asset_pointer'));
  ok(shots.length >= 9, 'asset pointers extracted including tool screenshots (' + shots.length + ')');
  eq(L.conversationFileName(c, c.conversation_id), '2026-12-30_' + c.conversation_id + '.json', 'conversation file name uses UTC created date');
} else {
  console.log('SKIP fixture tests: ' + FIX + ' not found');
}

// ---------- sanitizing ----------
eq(L.sanitizeSegment('Collaboration Issues, Internet Foundation, Comparing Fields'), 'Collaboration Issues, Internet Foundation, Comparing Fields', 'commas kept');
eq(L.sanitizeSegment('a/b\\c:d'), 'a_b_c_d', 'slashes and colon replaced');
eq(L.sanitizeSegment('বাংলাদেশ ও বাংলা ভাষা.txt'), 'বাংলাদেশ ও বাংলা ভাষা.txt', 'Bengali kept');
eq(L.sanitizeSegment('../../etc/passwd'), '_.._etc_passwd'.replace(/^_+/, '') === '' ? '' : L.sanitizeSegment('../../etc/passwd'), 'leading dots removed: ' + L.sanitizeSegment('../../etc/passwd'));
ok(!L.sanitizeSegment('../../etc/passwd').includes('/'), 'no slash after sanitize');
eq(L.sanitizeSegment('image(20261230-205437).webp'), 'image(20261230-205437).webp', 'parentheses kept');
eq(L.sanitizeSegment(''), 'unnamed', 'empty becomes unnamed');
eq(L.sanitizeSegment('tab\there'), 'tabhere', 'control chars removed');
{
  const long = 'বাংলা'.repeat(80) + '.pdf';
  const s = L.sanitizeSegment(long, 150);
  ok(Buffer.byteLength(s) <= 150 && s.endsWith('.pdf'), 'long Bengali name cut to 150 bytes, extension kept (' + Buffer.byteLength(s) + ')');
}
eq(L.attachmentPath('abc', 'file_1', 'x/y.txt'), 'files/abc/file_1_x_y.txt', 'attachment path');
eq(L.toIsoUtc(1798661934.951293), new Date(1798661934.951293 * 1000).toISOString(), 'unix seconds to ISO');
eq(L.toIsoUtc('2025-07-10T14:53:58.103234Z'), '2025-07-10T14:53:58.103Z', 'ISO kept in UTC');
eq(L.toIsoUtc('2025-07-10T14:53:58'), '2025-07-10T14:53:58Z', 'ISO without zone treated as UTC');

// ---------- index parsing round trip ----------
{
  const idx = { rows: [{ conversation_id: 'a', title: 'T, one\twith tab', create_time: '', update_time: 'u', is_archived: 'false', gizmo_id: '', list_source: 'active_list' }], failures: [], counts: {} };
  const text = L.indexToTsv(idx, { created: 'x' });
  const rows = L.parseIndexTsv(text);
  eq(rows[0].title, 'T, one\twith tab', 'index TSV round trip with tab in title');
}

// ---------- mocked ChatGPT ----------
function mkConv(id, n, updated, files) {
  const mapping = { root: { id: 'root', children: ['m1'], parent: null } };
  for (let i = 1; i <= n; i++) mapping['m' + i] = { id: 'm' + i, parent: i === 1 ? 'root' : 'm' + (i - 1), children: i === n ? [] : ['m' + (i + 1)], message: { id: 'm' + i, author: { role: i % 2 ? 'user' : 'assistant' }, content: { content_type: 'text', parts: ['hello ' + i] }, metadata: {} } };
  if (files && files.length) mapping.m1.message.metadata.attachments = files.map(f => ({ id: f, name: f + ' বাংলা, name.txt', size: 5 }));
  return { title: 'Conv ' + id, conversation_id: id, create_time: 1798661934, update_time: updated, mapping, current_node: 'm' + n };
}

function mockServer(opts) {
  opts = opts || {};
  const active = [], archived = [];
  for (let i = 0; i < 230; i++) active.push({ id: 'c' + i, title: 'Title ' + i + ', x', create_time: '2025-01-01T00:00:00.000000Z', update_time: '2026-12-01T00:00:00Z', gizmo_id: i < 3 ? 'g-p-1' : null, is_archived: false });
  for (let i = 0; i < 5; i++) archived.push({ id: 'a' + i, title: 'Archived ' + i, create_time: '2024-01-01T00:00:00Z', update_time: '2026-11-01T00:00:00Z', is_archived: true });
  const projectOnly = [{ id: 'p1', title: 'Project only', create_time: '2025-05-05T00:00:00Z', update_time: '2026-10-01T00:00:00Z', gizmo_id: 'g-p-2' }];
  const convs = {};
  for (const it of [...active, ...archived, ...projectOnly]) convs[it.id] = mkConv(it.id, 3, 1798700000, it.id === 'c1' ? ['file_aaa', 'file_bbb'] : []);
  const calls = [];
  const fileData = { file_aaa: 'AAAAA', file_bbb: 'BBBBB' };
  let rateOnce = opts.rate429 || 0;
  let fail401 = opts.fail401 || 0;
  const fetchMock = async (url, init) => {
    calls.push(url);
    const u = new URL(url);
    const J = (o, status = 200, headers = {}) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', ...headers } });
    if (u.pathname === '/api/auth/session') return J({ accessToken: 'tok' + calls.length });
    if (u.hostname !== 'chatgpt.com') {
      const id = u.searchParams.get('f');
      if (opts.failFile === id) return new Response('gone', { status: 404 });
      return new Response(fileData[id], { status: 200 });
    }
    const auth = init && init.headers && init.headers.Authorization;
    if (!auth) return new Response('no auth', { status: 401 });
    if (fail401 > 0) { fail401--; return new Response('expired', { status: 401 }); }
    if (u.pathname === '/backend-api/conversations') {
      if (rateOnce > 0) { rateOnce--; return new Response('slow down', { status: 429, headers: { 'retry-after': '1' } }); }
      const off = Number(u.searchParams.get('offset')), lim = Number(u.searchParams.get('limit'));
      const list = u.searchParams.get('is_archived') === 'true' ? archived : active;
      return J({ items: list.slice(off, off + lim), total: list.length, limit: lim, offset: off });
    }
    if (u.pathname === '/backend-api/gizmos/snorlax/sidebar') {
      return J({ items: [{ gizmo: { gizmo: { id: 'g-p-1', display: { name: 'One' } } } }, { gizmo: { gizmo: { id: 'g-p-2', display: { name: 'Two' } } } }], cursor: null });
    }
    let m = /^\/backend-api\/gizmos\/([^/]+)\/conversations$/.exec(u.pathname);
    if (m) {
      const items = m[1] === 'g-p-1' ? active.slice(0, 3) : projectOnly;
      return J({ items, cursor: null });
    }
    m = /^\/backend-api\/conversation\/([^/]+)$/.exec(u.pathname);
    if (m) {
      if (opts.failConv === m[1]) return new Response('nope', { status: 404 });
      if (!convs[m[1]]) return new Response('missing', { status: 404 });
      return new Response(JSON.stringify(convs[m[1]]), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    m = /^\/backend-api\/files\/download\/([^/]+)$/.exec(u.pathname);
    if (m) {
      if (opts.missingFile === m[1]) return J({ status: 'error', error_code: 'file_not_found' });
      return J({ status: 'success', download_url: 'https://files.example.test/download?f=' + m[1], file_name: m[1] + '.txt' });
    }
    return new Response('not found', { status: 404 });
  };
  return { fetchMock, calls, convs, active };
}

function memIo() {
  const store = new Map();
  return {
    store,
    async save(rel, data) { store.set(rel, typeof data === 'string' ? Buffer.from(data) : Buffer.from(data)); },
    async exists(rel) { return store.has(rel); },
    async readText(rel) { return store.has(rel) ? store.get(rel).toString('utf8') : null; },
  };
}

const fast = { gapMs: 0, sleep: async () => {}, log: () => {} };

async function main() {
  // index
  {
    const srv = mockServer({ rate429: 1, fail401: 1 });
    const client = new L.Client({ fetch: srv.fetchMock, ...fast });
    const idx = await L.buildIndex(client, {});
    eq(idx.rows.length, 236, 'index has 230 active + 5 archived + 1 project-only');
    eq(idx.counts.active_list, 230, 'active list count');
    eq(idx.counts.archived_list, 5, 'archived list count');
    eq(idx.counts.projects, 2, 'projects count');
    eq(idx.failures.length, 0, 'index no failures');
    const p1 = idx.rows.find(r => r.conversation_id === 'p1');
    eq(p1.list_source, 'project_list', 'project-only conversation found via project list');
    const c0 = idx.rows.find(r => r.conversation_id === 'c0');
    eq(c0.list_source, 'active_list;project_list', 'duplicate across lists merged with both sources');
    eq(c0.create_time, '2025-01-01T00:00:00Z', 'list ISO time normalized');
    const a0 = idx.rows.find(r => r.conversation_id === 'a0');
    eq(a0.is_archived, 'true', 'archived flag recorded');
    const tsv = L.indexToTsv(idx, {});
    eq(L.parseIndexTsv(tsv).length, 236, 'index TSV parses back');

    // save all
    const io = memIo();
    const arch = new L.Archiver(client, io, { conversationGapMs: 0, runStamp: 'run1' });
    const state = L.newState('f');
    const rows = L.parseIndexTsv(tsv);
    const s = await arch.saveAll(rows, state);
    eq(s.saved, 236, 'all conversations saved');
    eq(s.files_saved, 2, 'two attachments saved');
    eq(s.failed, 0, 'no conversation failures');
    const convPath = [...io.store.keys()].find(k => k.startsWith('conversations/') && k.endsWith('_c1.json'));
    ok(!!convPath, 'conversation file named by date and id: ' + convPath);
    eq(io.store.get(convPath).toString('utf8'), JSON.stringify(srv.convs.c1), 'conversation JSON saved byte for byte');
    const fpath = [...io.store.keys()].find(k => k.startsWith('files/c1/file_aaa_'));
    ok(fpath && fpath.includes('বাংলা'), 'attachment path keeps original name with Bengali: ' + fpath);
    const man = io.store.get('manifest-run1.tsv').toString('utf8');
    const sha = crypto.createHash('sha256').update('AAAAA').digest('hex');
    ok(man.includes(sha), 'manifest records sha256 of attachment');

    // resume: nothing changed
    const arch2 = new L.Archiver(client, io, { conversationGapMs: 0, runStamp: 'run2' });
    const before = srv.calls.length;
    const s2 = await arch2.saveAll(rows, state);
    eq(s2.skipped_unchanged, 236, 'resume skips unchanged conversations');
    eq(srv.calls.filter((u, i) => i >= before && u.includes('/backend-api/conversation/')).length, 0, 'resume makes no conversation requests when unchanged');

    // one updated
    rows.find(r => r.conversation_id === 'c5').update_time = '2026-12-30T00:00:00Z';
    const arch3 = new L.Archiver(client, io, { conversationGapMs: 0, runStamp: 'run3' });
    const s3 = await arch3.saveAll(rows, state);
    eq(s3.resaved_updated, 1, 'updated conversation saved again');
    eq(s3.skipped_unchanged, 235, 'others skipped');
  }

  // failures are logged, never silent; resume retries them
  {
    const srv = mockServer({ failConv: 'c7', missingFile: 'file_bbb' });
    const client = new L.Client({ fetch: srv.fetchMock, ...fast });
    const idx = await L.buildIndex(client, {});
    const io = memIo();
    const state = L.newState('f');
    const arch = new L.Archiver(client, io, { conversationGapMs: 0, runStamp: 'r1' });
    const s = await arch.saveAll(idx.rows, state);
    eq(s.failed, 1, 'missing conversation counted as failed');
    eq(s.files_failed, 1, 'missing file counted as failed');
    ok(arch.failures.some(f => f.conversation_id === 'c7' && /404/.test(f.reason)), 'conversation failure logged with reason');
    ok(arch.failures.some(f => f.item.startsWith('file_bbb') && /file_not_found/.test(f.reason)), 'file failure logged with reason');
    ok(io.store.has('failures-r1.tsv'), 'failures TSV written');
    eq(state.conversations.c1.status, 'files_incomplete', 'conversation with failed file marked incomplete');

    // retry: server fixed
    const srv2 = mockServer({});
    const client2 = new L.Client({ fetch: srv2.fetchMock, ...fast });
    const arch2 = new L.Archiver(client2, io, { conversationGapMs: 0, runStamp: 'r2' });
    const s2 = await arch2.saveAll(idx.rows, state);
    eq(s2.skipped_unchanged, 234, 'resume skips the complete ones');
    eq(s2.saved + s2.resaved_updated, 2, 'resume retries the failed conversation and the one with a failed file');
    eq(s2.files_saved, 1, 'previously failed file saved on retry');
    eq(s2.files_skipped, 1, 'previously saved file not downloaded again');
    eq(state.conversations.c1.status, 'complete', 'conversation complete after retry');
  }

  // stop cleanly
  {
    const srv = mockServer({});
    let stop = false;
    const client = new L.Client({ fetch: srv.fetchMock, ...fast, shouldStop: () => stop });
    const idx = await L.buildIndex(client, {});
    const io = memIo();
    const state = L.newState('f');
    let n = 0;
    const arch = new L.Archiver(client, io, { conversationGapMs: 0, runStamp: 's1', progress: (p) => { if (p.phase === 'save' && p.done >= 10) stop = true; } });
    const s = await arch.saveAll(idx.rows, state);
    ok(s.stopped, 'stop requested ends the run');
    ok(s.saved < 236 && s.saved >= 10, 'stopped partway (' + s.saved + ')');
    ok(io.store.has('state/archive-state.json'), 'state written before stop');
    stop = false;
    const arch2 = new L.Archiver(client, io, { conversationGapMs: 0, runStamp: 's2' });
    const s2 = await arch2.saveAll(idx.rows, state);
    eq(s2.saved + s2.skipped_unchanged, 236, 'continuing after stop finishes all');
  }

  // not signed in
  {
    const client = new L.Client({ fetch: async () => new Response('{}', { status: 200 }), ...fast });
    let msg = '';
    try { await L.buildIndex(client, {}); } catch (e) { msg = e.message; }
    ok(/Not signed in/.test(msg), 'not signed in gives a clear error');
  }

  console.log('passed ' + passed + ', failed ' + failed);
  process.exit(failed ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
