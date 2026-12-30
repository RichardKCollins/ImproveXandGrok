#!/usr/bin/env python3
# match-saved-texts.py  (MIT license)  Written by Grok Bot for Richard Collins, The Internet Foundation, 2026-12-30.
#
# Matches saved text files (for example texts copied from Grok conversations and kept with the
# conversation's share link) to the Grok conversations in an X archive, and builds one table
# with one row per conversation. Runs on your own computer. Python 3 standard library only.
# Uses no network. Never changes the archive or the saved files.
#
# Run inside the unzipped X archive folder (the folder that contains "data"):
#     python3 match-saved-texts.py SAVED
# SAVED is a folder of saved text files, or a zip of them.
# Options:
#     --chats PATH     Grok chat file (default data/grok-chat-item.js, or its -part files)
#     --tz ZONE        time zone for the table (default America/Chicago; needs Python 3.9 or newer
#                      for other zones)
#
# Writes one folder, grok-saved-match-YYYY-MM-DD-HHMMSS, in the current folder, and prints only
# its name. The folder is private: it contains saved-file names and opening words.
#     chat-table.tsv         one row per conversation, with measured columns
#     saved-file-matches.tsv one row per saved file, with the conversation it matched and how
#     counts.txt             counts only, no text, names or links
#     README.txt             method
#
# How matching works
# 1. Text is normalized: Unicode NFKC, curly quotes straightened, links removed, lower case,
#    punctuation turned into spaces.
# 2. Each conversation is represented by the words you wrote in it. A bare post link that opens
#    a conversation is left out, because it is not your own words.
# 3. Each saved file is represented by its words, without links.
# 4. Word 5-grams (runs of 5 words) of the file are looked up in an index of the conversations.
#    For each candidate conversation two coverages are measured:
#      file coverage: share of the file's 5-grams found in your messages of that conversation;
#      chat coverage: share of that conversation's 5-grams (your messages) found in the file.
#    score = file coverage.
# 5. A file matches the best candidate if file coverage is at least 0.5 and the best score is
#    ahead of the second best by at least 0.15. Otherwise it is "ambiguous" (two close
#    candidates) or "not matched". Files with fewer than 5 words are "too short".
# 6. Saved files dated after the last message in the archive may belong to later conversations.
#    The file date in a zip is the file's modification time, which is not always the date of
#    the conversation.
import datetime
import glob
import html
import json
import os
import re
import sys
import unicodedata
import zipfile
import collections

VERSION = '1.0'
K = 5

# ---------------------------------------------------------------- time

def parse_time(v):
    if v in (None, ''):
        return None
    s = str(v).strip()
    try:
        if s.isdigit():
            n = int(s)
            if n > 10**11:
                n /= 1000
            return datetime.datetime.fromtimestamp(n, datetime.timezone.utc)
        return datetime.datetime.fromisoformat(s.replace('Z', '+00:00')).astimezone(datetime.timezone.utc)
    except Exception:
        return None


def zone(name):
    if name in ('UTC', 'utc'):
        return datetime.timezone.utc
    try:
        from zoneinfo import ZoneInfo
        return ZoneInfo(name)
    except Exception:
        if name == 'America/Chicago':
            return None  # fall back to fixed rules below
        raise SystemExit('unknown time zone: ' + name)


def chicago_fallback(u):
    y = u.year
    def nth_sunday(month, n):
        d = datetime.date(y, month, 1)
        return 1 + (6 - d.weekday()) % 7 + 7 * (n - 1)
    start = datetime.datetime(y, 3, nth_sunday(3, 2), 8, tzinfo=datetime.timezone.utc)
    end = datetime.datetime(y, 11, nth_sunday(11, 1), 7, tzinfo=datetime.timezone.utc)
    off = -5 if start <= u < end else -6
    return u + datetime.timedelta(hours=off)


def fmt(u, tz, name):
    if u is None:
        return ''
    if tz is None:
        return chicago_fallback(u).strftime('%Y-%m-%d %H:%M:%S')
    return u.astimezone(tz).strftime('%Y-%m-%d %H:%M:%S')

# ---------------------------------------------------------------- loading

def label(v):
    if isinstance(v, dict):
        for k in ('name', 'originalName'):
            if v.get(k) not in (None, ''):
                return str(v[k])
        return str(v.get('value', ''))
    return '' if v is None else str(v)


def inner(r):
    if isinstance(r, dict) and len(r) == 1:
        v = next(iter(r.values()))
        if isinstance(v, dict):
            return v
    return r if isinstance(r, dict) else {}


def parse_js(path):
    s = open(path, encoding='utf-8').read()
    i = s.find('=')
    body = s[i + 1:].strip().rstrip(';') if i >= 0 else s
    d = json.loads(body) if body else []
    return [inner(r) for r in (d if isinstance(d, list) else [d])]


def load_chats(path):
    paths = []
    if path and os.path.isfile(path):
        paths = [path]
    else:
        if os.path.isfile(os.path.join('data', 'grok-chat-item.js')):
            paths = [os.path.join('data', 'grok-chat-item.js')]
        else:
            paths = sorted(glob.glob(os.path.join('data', 'grok-chat-item-part*.js')))
    if not paths:
        raise SystemExit('no Grok chat file found')
    recs = []
    for p in paths:
        recs.extend(parse_js(p))
    chats = collections.OrderedDict()
    for order, g in enumerate(recs):
        chats.setdefault(str(g.get('chatId', '')), []).append((g.get('createdAt') or '', order, g))
    out = []
    for cid, ms in chats.items():
        ms.sort(key=lambda x: (x[0], x[1]))
        msgs = []
        for _, _, g in ms:
            posts = g.get('postIds') or []
            msgs.append({'sender': label(g.get('sender')), 'text': g.get('message') if isinstance(g.get('message'), str) else '',
                         'dt': parse_time(g.get('createdAt')), 'posts': [str(p) for p in posts] if isinstance(posts, list) else [],
                         'atts': g.get('attachments') or []})
        out.append({'chat': cid, 'msgs': msgs})
    return paths, out, len(recs)


def load_saved(src):
    files = []
    if os.path.isdir(src):
        for root, dirs, names in os.walk(src):
            for n in sorted(names):
                if n.lower().endswith('.txt'):
                    p = os.path.join(root, n)
                    b = open(p, 'rb').read()
                    mt = datetime.datetime.fromtimestamp(os.path.getmtime(p), datetime.timezone.utc)
                    files.append({'name': os.path.relpath(p, src), 'bytes': b, 'mtime': mt})
    elif zipfile.is_zipfile(src):
        with zipfile.ZipFile(src) as z:
            for info in z.infolist():
                if info.is_dir() or not info.filename.lower().endswith('.txt'):
                    continue
                # zip times have no zone; they are kept as written
                mt = datetime.datetime(*info.date_time)
                files.append({'name': info.filename, 'bytes': z.read(info), 'mtime': mt, 'mtime_unzoned': True})
    else:
        raise SystemExit('saved texts not found: ' + src)
    for f in files:
        b = f['bytes']
        try:
            f['text'] = b.decode('utf-8-sig')
        except UnicodeDecodeError:
            f['text'] = b.decode('utf-8', 'replace')
    return files

# ---------------------------------------------------------------- text

URL_RE = re.compile(r'https?://\S+')
SHARE_RE = re.compile(r'https?://(?:www\.|mobile\.)?(?:(?:x|twitter)\.com/i/grok/share/|grok\.com/(?:share|s)/)[A-Za-z0-9_-]+', re.I)
BARE_POST_RE = re.compile(r'^\s*https?://(?:www\.|mobile\.)?(?:x|twitter)\.com/(?:#!/)?([A-Za-z0-9_]{1,20})/status/(\d+)(?:[/?#]\S*)?\s*$', re.I)


def norm(s):
    s = unicodedata.normalize('NFKC', html.unescape(s or ''))
    s = s.replace('\u2019', "'").replace('\u2018', "'").replace('\u201c', '"').replace('\u201d', '"')
    s = URL_RE.sub(' ', s)
    s = s.lower()
    return ' '.join(re.sub(r'[^a-z0-9]+', ' ', s).split())


def shingles(words):
    if not words:
        return set()
    if len(words) < K:
        return {' '.join(words)}
    return {' '.join(words[j:j + K]) for j in range(len(words) - K + 1)}


def cell(v):
    return str(v).replace('\t', ' ').replace('\r', ' ').replace('\n', ' ')

# ---------------------------------------------------------------- main

def arg(name, default=None):
    if name in sys.argv:
        i = sys.argv.index(name)
        if i + 1 < len(sys.argv):
            return sys.argv[i + 1]
    return default


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    skip = set()
    for opt in ('--chats', '--tz'):
        v = arg(opt)
        if v:
            skip.add(v)
    args = [a for a in args if a not in skip]
    if not args:
        name = 'match-saved-texts-help.txt'
        open(name, 'w', encoding='utf-8').write(__doc__)
        print(name)
        return 0
    tzname = arg('--tz', 'America/Chicago')
    tz = zone(tzname)
    paths, chats, nmsg = load_chats(arg('--chats'))
    saved = load_saved(args[0])

    index = collections.defaultdict(set)
    for c in chats:
        users = [m for m in c['msgs'] if m['sender'].lower() == 'user']
        c['user_turns'] = len(users)
        c['grok_turns'] = sum(1 for m in c['msgs'] if m['sender'].lower() in ('agent', 'grok'))
        dts = [m['dt'] for m in c['msgs'] if m['dt']]
        c['start'] = min(dts) if dts else None
        c['end'] = max(dts) if dts else None
        first = c['msgs'][0] if c['msgs'] else None
        m = BARE_POST_RE.match(first['text']) if first and first['sender'].lower() == 'user' else None
        c['opening_post'] = m.group(2) if m else ''
        c['opening_handle'] = (m.group(1) if m and m.group(1).lower() != 'i' else '')
        c['opening_type'] = 'post link' if m else 'own prompt'
        words = []
        for i, u in enumerate(users):
            if i == 0 and m:
                continue
            words.extend(norm(u['text']).split())
        c['user_words'] = words
        c['sh'] = shingles(words)
        c['cited'] = len(set(p for g in c['msgs'] if g['sender'].lower() in ('agent', 'grok') for p in g['posts']))
        c['outside'] = len(set(u.rstrip('.,;:!?') for g in c['msgs'] for u in URL_RE.findall(g['text'])
                               if not re.match(r'https?://(?:www\.|mobile\.)?(?:x|twitter)\.com/', u, re.I)))
        c['atts'] = sum(len(g['atts']) for g in c['msgs'])
        norm_users = [' '.join(norm(u['text']).split()) for u in users]
        c['repeated'] = len(norm_users) - len(set(x for x in norm_users if x))
        c['saved'] = []
        for g in c['sh']:
            index[g].add(c['chat'])
    by_id = {c['chat']: c for c in chats}
    last = max((c['end'] for c in chats if c['end']), default=None)

    results = []
    for f in saved:
        fw = norm(f['text']).split()
        fs = shingles(fw)
        links = SHARE_RE.findall(f['text'])
        r = {'file': f, 'links': links, 'words': len(fw), 'chat': '', 'score': 0.0, 'second': 0.0, 'chat_cov': 0.0, 'status': ''}
        if len(fw) < K:
            r['status'] = 'too short'
            results.append(r)
            continue
        cnt = collections.Counter()
        for g in fs:
            for cid in index.get(g, ()):
                cnt[cid] += 1
        scored = []
        for cid, n in cnt.items():
            c = by_id[cid]
            fc = n / len(fs)
            cc = len(fs & c['sh']) / len(c['sh']) if c['sh'] else 0.0
            scored.append((fc, cc, cid))
        scored.sort(key=lambda x: (-x[0], -x[1], x[2]))
        if scored:
            r['score'], r['chat_cov'] = scored[0][0], scored[0][1]
            r['second'] = scored[1][0] if len(scored) > 1 else 0.0
            if r['score'] >= 0.5 and r['score'] - r['second'] >= 0.15:
                r['chat'] = scored[0][2]
                r['status'] = 'matched'
            elif r['score'] >= 0.5:
                r['status'] = 'ambiguous: two conversations fit about equally'
            else:
                r['status'] = 'not matched: best file coverage below 0.5'
        else:
            r['status'] = 'not matched: no shared word runs'
        if r['status'].startswith('not matched') and last and not f.get('mtime_unzoned') and f['mtime'] > last + datetime.timedelta(days=1):
            r['status'] += '; file date is after the archive ends'
        if r['chat']:
            by_id[r['chat']]['saved'].append(r)
        results.append(r)

    stamp = datetime.datetime.now().strftime('%Y-%m-%d-%H%M%S')
    out = 'grok-saved-match-' + stamp
    os.makedirs(out, exist_ok=False)

    L = ['# One row per Grok conversation. PRIVATE: contains opening words and saved-file names.',
         '# Built by match-saved-texts.py version ' + VERSION + '. Times in ' + tzname + '.',
         '# Sources: ' + ', '.join(paths) + ' ; saved texts: ' + args[0],
         '# Measured columns only. Purpose, outcome and value labels are judgments and are not written by this program.',
         '\t'.join(['n', 'chat_id', 'start', 'end', 'messages', 'user_turns', 'grok_turns', 'opening_type', 'explained_post_id',
                     'explained_post_handle', 'posts_cited_by_grok', 'outside_links', 'attachments', 'repeated_identical_user_turns',
                     'saved_files_matched', 'saved_file_names', 'share_links_in_saved_files', 'opening_words'])]
    for i, c in enumerate(sorted(chats, key=lambda c: (c['start'] is None, c['start'] or datetime.datetime.min.replace(tzinfo=datetime.timezone.utc))), 1):
        first_user = next((m['text'] for m in c['msgs'] if m['sender'].lower() == 'user'), '')
        opening = ' '.join(first_user.split())[:150]
        L.append('\t'.join(cell(x) for x in (
            i, c['chat'], fmt(c['start'], tz, tzname), fmt(c['end'], tz, tzname), len(c['msgs']), c['user_turns'], c['grok_turns'],
            c['opening_type'], c['opening_post'], c['opening_handle'], c['cited'], c['outside'], c['atts'], c['repeated'],
            len(c['saved']), ' | '.join(r['file']['name'] for r in c['saved']),
            ' | '.join(sorted(set(l for r in c['saved'] for l in r['links']))), opening)))
    open(os.path.join(out, 'chat-table.tsv'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')

    L = ['# One row per saved text file. PRIVATE: contains saved-file names.',
         '# file coverage = share of the file\'s word runs found in your messages of the best conversation.',
         '# chat coverage = share of that conversation\'s word runs (your messages) found in the file.',
         '\t'.join(['n', 'saved_file', 'file_date', 'words', 'share_links', 'status', 'matched_chat_id', 'file_coverage',
                     'second_best_file_coverage', 'chat_coverage'])]
    for i, r in enumerate(results, 1):
        f = r['file']
        L.append('\t'.join(cell(x) for x in (
            i, f['name'], f['mtime'].strftime('%Y-%m-%d %H:%M:%S'), r['words'], ' '.join(r['links']), r['status'], r['chat'],
            '%.3f' % r['score'], '%.3f' % r['second'], '%.3f' % r['chat_cov'])))
    open(os.path.join(out, 'saved-file-matches.tsv'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')

    st = collections.Counter(r['status'].split(';')[0].split(':')[0] for r in results)
    C = ['Saved texts matched to Grok conversations: counts only',
         'Built by match-saved-texts.py version ' + VERSION + '. No text, names or links.',
         '',
         'conversations: %d' % len(chats),
         'messages: %d' % nmsg,
         'conversations opened by a bare post link: %d' % sum(1 for c in chats if c['opening_post']),
         'saved text files: %d' % len(saved)]
    for k in sorted(st):
        C.append('  %s: %d' % (k, st[k]))
    C.append('conversations matched to at least one saved file: %d' % sum(1 for c in chats if c['saved']))
    open(os.path.join(out, 'counts.txt'), 'w', encoding='utf-8').write('\n'.join(C) + '\n')
    lines = open(os.path.abspath(__file__), encoding='utf-8').read().split('\n')
    doc = [l[2:] if l.startswith('# ') else l[1:] for l in lines[2:] if l.startswith('#')]
    open(os.path.join(out, 'README.txt'), 'w', encoding='utf-8').write('\n'.join(doc) + '\n')
    print(out)
    return 0


if __name__ == '__main__':
    sys.exit(main())
