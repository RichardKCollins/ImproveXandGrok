// ChatGPT Conversation Archiver - page logic.
// SPDX-License-Identifier: MIT
(function () {
  'use strict';
  const L = globalThis.ChatGPTArchiverLib;
  const $ = (id) => document.getElementById(id);
  const hasChrome = typeof chrome !== 'undefined' && chrome.downloads && chrome.storage;

  let stopFlag = false;
  let running = false;
  let chosenIndexText = null;

  function log(msg) {
    const t = new Date();
    const hh = String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0') + ':' + String(t.getSeconds()).padStart(2, '0');
    const el = $('log');
    el.textContent += hh + '  ' + msg + '\n';
    el.scrollTop = el.scrollHeight;
  }

  function phase(msg) { $('phase').textContent = msg; }

  function counts(lines) {
    const el = $('counts');
    el.textContent = '';
    for (const line of lines) {
      const d = document.createElement('div');
      d.textContent = line;
      el.appendChild(d);
    }
  }

  function setRunning(on) {
    running = on;
    $('btnIndex').disabled = on;
    $('btnSave').disabled = on;
    $('btnNewFolder').disabled = on;
    $('btnStop').disabled = !on;
  }

  // ---------- storage ----------
  async function sget(keys) { return hasChrome ? chrome.storage.local.get(keys) : {}; }
  async function sset(obj) { if (hasChrome) await chrome.storage.local.set(obj); }

  // ---------- downloads ----------
  const savedDownloads = new Map(); // relative path -> download id

  function waitDownload(id) {
    return new Promise((resolve, reject) => {
      const check = async () => {
        const items = await chrome.downloads.search({ id });
        const it = items && items[0];
        if (!it) return reject(new Error('Download disappeared'));
        if (it.state === 'complete') return resolve(it);
        if (it.state === 'interrupted') return reject(new Error('Download interrupted: ' + (it.error || '')));
        setTimeout(check, 250);
      };
      check();
    });
  }

  async function findExisting(folder, rel) {
    // Look for a completed download by this extension at that path.
    const items = await chrome.downloads.search({ state: 'complete', orderBy: ['-startTime'], limit: 1000000 });
    const suffix = '/' + folder + '/' + rel;
    for (const it of items) {
      if (it.exists && it.filename && it.filename.replace(/\\/g, '/').endsWith(suffix)) return it;
    }
    return null;
  }

  function makeIo(folder) {
    return {
      async save(rel, data, mime) {
        const blob = new Blob([data], { type: mime || 'application/octet-stream' });
        const url = URL.createObjectURL(blob);
        try {
          const id = await chrome.downloads.download({
            url,
            filename: folder + '/' + rel,
            conflictAction: 'overwrite',
            saveAs: false,
          });
          await waitDownload(id);
          savedDownloads.set(rel, id);
        } finally {
          setTimeout(() => URL.revokeObjectURL(url), 60000);
        }
      },
      async exists(rel) {
        if (!rel) return false;
        const id = savedDownloads.get(rel);
        if (id !== undefined) {
          const items = await chrome.downloads.search({ id });
          if (items && items[0] && items[0].exists && items[0].state === 'complete') return true;
        }
        return !!(await findExisting(folder, rel));
      },
      async readText(rel) {
        let it = null;
        const id = savedDownloads.get(rel);
        if (id !== undefined) {
          const items = await chrome.downloads.search({ id });
          if (items && items[0] && items[0].exists) it = items[0];
        }
        if (!it) it = await findExisting(folder, rel);
        if (!it) return null;
        const r = await fetch('file://' + it.filename);
        return r.text();
      },
    };
  }

  async function folderName() {
    const st = await sget(['archiveFolder']);
    if (st.archiveFolder) return st.archiveFolder;
    const f = 'ChatGPT-archive-' + L.localDate();
    await sset({ archiveFolder: f });
    return f;
  }

  function makeClient() {
    return new L.Client({
      shouldStop: () => stopFlag,
      gapMs: 1500,
      log: (m) => log(m),
    });
  }

  // ---------- Step 1 ----------
  async function doIndex() {
    stopFlag = false;
    setRunning(true);
    phase('Step 1: making the list of conversations...');
    counts([]);
    try {
      const folder = await folderName();
      const client = makeClient();
      const index = await L.buildIndex(client, {
        progress: (p) => { phase('Step 1: ' + p.detail + '. Conversations found so far: ' + p.found); },
      });
      const stamp = L.localStamp();
      const name = 'index/chatgpt-index-' + stamp + '.tsv';
      const io = makeIo(folder);
      await io.save(name, L.indexToTsv(index, { created: stamp }), 'text/tab-separated-values');
      if (index.failures.length) {
        const txt = ['# index failures ' + stamp, 'time_utc\tstep\tconversation_id\titem\treason']
          .concat(index.failures.map(f => [new Date().toISOString(), f.step, f.conversation_id, f.item, f.reason].map(L.tsvCell).join('\t'))).join('\n') + '\n';
        await io.save('index/chatgpt-index-failures-' + stamp + '.tsv', txt, 'text/tab-separated-values');
      }
      await sset({ latestIndex: { folder, name, text: L.indexToTsv(index, { created: stamp }), rows: index.rows.length } });
      const c = index.counts;
      phase('Step 1 finished. ' + index.rows.length + ' conversations in the index.');
      counts([
        'In the normal list: ' + c.active_list,
        'In the archived list: ' + c.archived_list,
        'Projects: ' + c.projects + ', entries in project lists: ' + c.project_lists,
        'Index file: Downloads/' + folder + '/' + name,
        index.failures.length ? 'Problems while listing: ' + index.failures.length + ' (see index/chatgpt-index-failures-' + stamp + '.tsv)' : 'Problems while listing: none',
      ]);
      log('Index written: ' + name + ' (' + index.rows.length + ' conversations)');
    } catch (e) {
      if (e instanceof L.StopRequested) { phase('Step 1 stopped. No index was written.'); }
      else { phase('Step 1 failed: ' + e.message); log('Step 1 failed: ' + e.message); }
    } finally {
      setRunning(false);
    }
  }

  // ---------- Step 2 ----------
  async function loadState(io, folder) {
    const st = await sget(['archiveState']);
    if (st.archiveState && st.archiveState.folder === folder) return st.archiveState;
    const txt = await io.readText('state/archive-state.json').catch(() => null);
    if (txt) {
      try { const s = JSON.parse(txt); if (s && s.conversations) return s; } catch (e) { /* ignore */ }
    }
    return L.newState(folder);
  }

  async function doSave() {
    stopFlag = false;
    setRunning(true);
    try {
      let text = chosenIndexText;
      let source = 'chosen file';
      if (!text) {
        const st = await sget(['latestIndex']);
        if (st.latestIndex) { text = st.latestIndex.text; source = 'Downloads/' + st.latestIndex.folder + '/' + st.latestIndex.name; }
      }
      if (!text) { phase('No index yet. Do Step 1 first, or choose an index file.'); return; }
      const rows = L.parseIndexTsv(text);
      const folder = await folderName();
      const io = makeIo(folder);
      const state = await loadState(io, folder);
      state.folder = folder;
      const gap = Math.max(1, Number($('gap').value) || 4) * 1000;
      const client = makeClient();
      const arch = new L.Archiver(client, io, {
        conversationGapMs: gap,
        progress: (p) => {
          const s = p.summary;
          phase('Step 2: ' + p.done + ' of ' + p.total + ' conversations. ' + p.detail);
          counts([
            'Saved new: ' + s.saved + '    Saved again (changed or retried): ' + s.resaved_updated + '    Already saved, unchanged: ' + s.skipped_unchanged + '    Failed: ' + s.failed,
            'Files saved: ' + s.files_saved + '    Files already saved: ' + s.files_skipped + '    Files failed: ' + s.files_failed,
            'Folder: Downloads/' + folder + '/',
          ]);
        },
      });
      // persist state in extension storage too, after each write of state files
      const origSave = io.save.bind(io);
      io.save = async (rel, data, mime) => {
        await origSave(rel, data, mime);
        if (rel === 'state/archive-state.json') await sset({ archiveState: state });
      };
      phase('Step 2: starting with ' + rows.length + ' conversations from ' + source);
      log('Step 2 started: ' + rows.length + ' conversations, folder Downloads/' + folder + '/');
      const s = await arch.saveAll(rows, state);
      await sset({ archiveState: state });
      phase((s.stopped ? 'Step 2 stopped. ' : 'Step 2 finished. ') + 'Run ' + arch.runStamp);
      counts([
        'Conversations in index: ' + s.total,
        'Saved new: ' + s.saved,
        'Saved again (changed or retried): ' + s.resaved_updated,
        'Already saved, unchanged: ' + s.skipped_unchanged,
        'Conversations failed: ' + s.failed,
        'Files saved: ' + s.files_saved + ', already saved: ' + s.files_skipped + ', failed: ' + s.files_failed,
        'Failures logged: ' + arch.failures.length + ' (failures-' + arch.runStamp + '.tsv)',
        'Folder: Downloads/' + folder + '/',
        s.fatal ? 'Stopped because: ' + s.fatal : '',
        s.stopped && !s.fatal ? 'Press "2. Save conversations" to continue where it stopped.' : '',
      ].filter(Boolean));
      log('Step 2 ' + (s.stopped ? 'stopped' : 'finished') + '. Summary: run-summary-' + arch.runStamp + '.txt');
    } catch (e) {
      phase('Step 2 failed: ' + e.message);
      log('Step 2 failed: ' + e.message);
    } finally {
      setRunning(false);
    }
  }

  // File download links can point to storage hosts other than chatgpt.com.
  // Ask once, from the button click, for permission to read those hosts.
  async function askFileHosts() {
    if (!hasChrome || !chrome.permissions || !chrome.permissions.request) return;
    try {
      const has = await chrome.permissions.contains({ origins: ['https://*/*'] });
      if (!has) {
        const granted = await chrome.permissions.request({ origins: ['https://*/*'] });
        log(granted ? 'Permission to download files from storage hosts: granted' : 'Permission to download files from storage hosts: not granted. Files stored outside chatgpt.com may fail and will be listed in the failures file.');
      }
    } catch (e) { log('Permission check failed: ' + e.message); }
  }
  $('btnIndex').addEventListener('click', () => { if (!running) doIndex(); });
  $('btnSave').addEventListener('click', async () => { if (running) return; await askFileHosts(); doSave(); });
  $('btnStop').addEventListener('click', () => { stopFlag = true; phase('Stopping after the current request...'); log('Stop requested'); });
  $('btnNewFolder').addEventListener('click', async () => {
    if (running) return;
    const f = 'ChatGPT-archive-' + L.localStamp();
    await sset({ archiveFolder: f, archiveState: null });
    phase('New archive folder: Downloads/' + f + '/');
  });
  $('indexFile').addEventListener('change', async (ev) => {
    const f = ev.target.files && ev.target.files[0];
    if (!f) { chosenIndexText = null; $('indexInfo').textContent = ''; return; }
    chosenIndexText = await f.text();
    try {
      const rows = L.parseIndexTsv(chosenIndexText);
      $('indexInfo').textContent = f.name + ': ' + rows.length + ' conversations';
    } catch (e) {
      chosenIndexText = null;
      $('indexInfo').textContent = f.name + ': ' + e.message;
    }
  });
  $('btnStop').disabled = true;

  folderName().then(f => { log('Archive folder: Downloads/' + f + '/'); }).catch(() => {});
  if (!hasChrome) { phase('Open this page from the extension in Chrome.'); }
})();
