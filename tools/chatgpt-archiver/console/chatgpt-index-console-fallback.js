// Console fallback for Step 1 only: make the index of all ChatGPT conversations.
// Use it only if the extension cannot be loaded.
// Open https://chatgpt.com while signed in, open DevTools (F12), Console,
// paste this whole file, press Enter. It saves chatgpt-index-<date-time>.tsv
// to Downloads. It prints only counts and the file name.
// SPDX-License-Identifier: MIT
(async () => {
  const O = 'https://chatgpt.com';
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (v) => {
    if (v === null || v === undefined || v === '') return '';
    let ms;
    if (typeof v === 'number' || /^\d+(\.\d+)?$/.test(String(v))) ms = Number(v) * 1000;
    else { let s = String(v); if (/^\d{4}-\d\d-\d\dT[\d:.]+$/.test(s)) s += 'Z'; ms = Date.parse(s); }
    return Number.isFinite(ms) ? new Date(ms).toISOString().replace('.000Z', 'Z') : '';
  };
  const cell = (v) => String(v ?? '').replace(/\\/g, '\\\\').replace(/\t/g, '\\t').replace(/\r/g, '\\r').replace(/\n/g, '\\n');
  let token = null;
  const session = async () => {
    const s = await (await fetch(O + '/api/auth/session', { credentials: 'include' })).json();
    if (!s.accessToken) throw new Error('Not signed in to ChatGPT');
    token = s.accessToken;
  };
  const getJson = async (url) => {
    for (let attempt = 0; ; attempt++) {
      if (!token) await session();
      const r = await fetch(url, { headers: { Authorization: 'Bearer ' + token }, credentials: 'include' });
      if (r.ok) { await sleep(1500); return r.json(); }
      if (r.status === 401 && attempt < 2) { token = null; continue; }
      if ((r.status === 429 || r.status >= 500) && attempt < 6) { await sleep(Math.min(5000 * 2 ** attempt, 300000)); continue; }
      throw new Error('HTTP ' + r.status + ' for ' + url.replace(O, ''));
    }
  };
  const rows = new Map();
  const failures = [];
  const counts = { active: 0, archived: 0, projects: 0, projectEntries: 0 };
  const add = (it, source, archived, gizmo) => {
    if (!it || !it.id) return;
    const prev = rows.get(it.id);
    if (prev) { if (!prev.list_source.split(';').includes(source)) prev.list_source += ';' + source; if (!prev.gizmo_id) prev.gizmo_id = it.gizmo_id || gizmo || ''; return; }
    rows.set(it.id, {
      conversation_id: it.id, title: it.title || '', create_time: iso(it.create_time), update_time: iso(it.update_time),
      is_archived: typeof it.is_archived === 'boolean' ? String(it.is_archived) : (archived === null ? '' : String(archived)),
      gizmo_id: it.gizmo_id || gizmo || '', list_source: source,
    });
  };
  for (const arch of [false, true]) {
    const src = arch ? 'archived_list' : 'active_list';
    let offset = 0;
    for (;;) {
      let d;
      try { d = await getJson(O + '/backend-api/conversations?offset=' + offset + '&limit=100&order=updated&is_archived=' + arch); }
      catch (e) { failures.push([src, offset, e.message]); break; }
      const items = d.items || [];
      items.forEach(it => add(it, src, arch, ''));
      counts[arch ? 'archived' : 'active'] += items.length;
      if (!items.length) break;
      offset += items.length;
      if (typeof d.total === 'number' && offset >= d.total) break;
    }
  }
  const projects = [];
  let cursor = null;
  for (;;) {
    let d;
    try { d = await getJson(O + '/backend-api/gizmos/snorlax/sidebar?conversations_per_gizmo=0' + (cursor !== null ? '&cursor=' + encodeURIComponent(cursor) : '')); }
    catch (e) { failures.push(['project list', '', e.message]); break; }
    for (const item of d.items || []) { const g = item && item.gizmo && (item.gizmo.gizmo || item.gizmo); if (g && g.id && !projects.some(p => p.id === g.id)) projects.push(g); }
    if (d.cursor === null || d.cursor === undefined || d.cursor === '') break;
    if (String(d.cursor) === String(cursor)) break;
    cursor = d.cursor;
  }
  counts.projects = projects.length;
  for (const p of projects) {
    let c = '0';
    for (;;) {
      let d;
      try { d = await getJson(O + '/backend-api/gizmos/' + encodeURIComponent(p.id) + '/conversations?cursor=' + encodeURIComponent(c) + '&limit=50'); }
      catch (e) { failures.push(['project ' + p.id, '', e.message]); break; }
      const items = d.items || [];
      items.forEach(it => add(it, 'project_list', null, p.id));
      counts.projectEntries += items.length;
      if (!items.length || d.cursor === null || d.cursor === undefined || d.cursor === '') break;
      c = String(d.cursor);
    }
  }
  const now = new Date();
  const stamp = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()) + '-' + pad(now.getHours()) + pad(now.getMinutes()) + pad(now.getSeconds());
  const cols = ['conversation_id', 'title', 'create_time', 'update_time', 'is_archived', 'gizmo_id', 'list_source'];
  const lines = ['# chatgpt-conversation-index', '# created_local\t' + stamp, '# source\tconsole fallback', '# times\tUTC ISO 8601',
    '# rows\t' + rows.size, '# counts\tactive_list=' + counts.active + '\tarchived_list=' + counts.archived + '\tprojects=' + counts.projects + '\tproject_list_entries=' + counts.projectEntries,
    '# failures\t' + failures.length, '# columns\t' + cols.join('\t'), cols.join('\t')];
  for (const r of rows.values()) lines.push(cols.map(k => cell(r[k])).join('\t'));
  const name = 'chatgpt-index-' + stamp + '.tsv';
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([lines.join('\n') + '\n'], { type: 'text/tab-separated-values' }));
  a.download = name;
  a.click();
  console.log('Conversations in index: ' + rows.size);
  console.log('Normal list: ' + counts.active + ', archived list: ' + counts.archived + ', projects: ' + counts.projects);
  console.log('Listing problems: ' + failures.length);
  console.log(name);
})();
