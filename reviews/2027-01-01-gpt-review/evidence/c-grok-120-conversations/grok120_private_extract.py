#!/usr/bin/env python3
"""Item c: how many of the 120 sampled Grok conversations were shown in full
in the reading views Grok Bot labeled on Dec 30, 2026, and how many were shortened.
Private inputs are read only to count; no conversation text is written to the report."""
import pickle, re, glob, os, collections, hashlib, datetime, sys
# Run this in the private working folder that holds sample120.pkl, chats.pkl and chat-sample-read/.
out = []
def p(s=""): out.append(s)
def sha(f): return hashlib.sha256(open(f, 'rb').read()).hexdigest()

sample = pickle.load(open('sample120.pkl', 'rb'))
chats = pickle.load(open('chats.pkl', 'rb'))
p("# Grok 120-conversation sample: reading completeness, Grok Bot, " + datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-6))).strftime("%Y-%m-%d %H:%M") + " CT")
p()
p("Inputs (private working files, counted only; sha256):")
for f in ['sample120.pkl', 'chats.pkl', 'sample2.py', 'grok-chats-labeled-sample-120-2026-12-30.tsv', 'labels120-raw.txt']:
    p(f"- {f}: {sha(f)}")
p(f"- chat-sample-read/C*.txt files: {len(glob.glob('chat-sample-read/C*.txt'))}")
p(f"- chat-sample-read/compact/*.txt files: {len(glob.glob('chat-sample-read/compact/*.txt'))}")
p(f"- chat-sample-read/short/*.txt files: {len(glob.glob('chat-sample-read/short/*.txt'))}")
p()

def ranges(text, who):
    out = []
    for m in re.finditer(r'(?m)^' + who + r'(\d+)(?:\.\.' + who + r'(\d+))?:', text):
        a = int(m.group(1)); b = int(m.group(2)) if m.group(2) else a
        out.append((a, b))
    return out

def omitted_user_turns(text):
    n = 0
    for m in re.finditer(r'(?m)^U(\d+)\.\.U(\d+): \[middle turns omitted in short view\]', text):
        n += int(m.group(2)) - int(m.group(1)) - 1
    return n

def load_views(d, prefix):
    views = {}
    for fn in sorted(glob.glob(f'chat-sample-read/{d}/*.txt')):
        t = open(fn, encoding='utf-8').read()
        parts = re.split(r'(?m)^######## (C\d{3}) \|', t)
        for i in range(1, len(parts), 2):
            views[parts[i]] = parts[i + 1]
    return views
compact = load_views('compact', 'g')
short = load_views('short', 's')

rows = []
for r in sample:
    sid = f"C{r['sid']:03d}"
    msgs = chats[r['chat_id']]
    n_msgs = len(msgs)
    n_user = sum(1 for m in msgs if m['sender']['name'] == 'User')
    n_agent = n_msgs - n_user
    # per-conversation reading file C###.txt (sample2.py: user messages cut at 2500 chars, Grok messages at 1200)
    c = open(f'chat-sample-read/{sid}.txt', encoding='utf-8').read()
    c_user = len(re.findall(r'(?m)^--- User ', c))
    c_agent = len(re.findall(r'(?m)^--- Agent', c))
    c_cut = len(re.findall(r'\[\.\.\.\d+ chars\]', c))
    cut_user = sum(1 for m in msgs if m['sender']['name'] == 'User' and len(m['message']) > 2500)
    cut_agent = sum(1 for m in msgs if m['sender']['name'] != 'User' and len(m['message']) > 1200)
    chars_total = sum(len(m['message']) for m in msgs)
    chars_shown = 0
    for m in msgs:
        lim = 2500 if m['sender']['name'] == 'User' else 1200
        chars_shown += min(len(m['message']), lim)
    # compact view
    cv = compact.get(sid, '')
    cv_user = sum(b - a + 1 for a, b in ranges(cv, 'U'))
    cv_agent = len(re.findall(r'(?m)^  A\d+:', cv))
    sv = short.get(sid, '')
    sv_user = sum(b - a + 1 for a, b in ranges(sv, 'U')) - omitted_user_turns(sv)
    sv_agent = len(re.findall(r'(?m)^  A\d+:', sv))
    rows.append(dict(sid=sid, stratum=r['stratum'], n_msgs=n_msgs, n_user=n_user, n_agent=n_agent,
                     c_user=c_user, c_agent=c_agent, c_cut=c_cut, cut_user=cut_user, cut_agent=cut_agent,
                     chars_total=chars_total, chars_shown=chars_shown,
                     cv_user=cv_user, cv_agent=cv_agent, sv_user=sv_user, sv_agent=sv_agent))

p(f"Sampled conversations: {len(rows)}")
allturns_C = [x for x in rows if x['c_user'] == x['n_user'] and x['c_agent'] == x['n_agent']]
p(f"C###.txt reading files that contain every turn of the conversation: {len(allturns_C)} of {len(rows)}")
nocut = [x for x in rows if x['c_cut'] == 0]
p(f"C###.txt reading files with no message cut short: {len(nocut)} of {len(rows)}")
cut = [x for x in rows if x['c_cut'] > 0]
p(f"C###.txt reading files with at least one message cut short: {len(cut)} of {len(rows)}")
p(f"  messages cut short in total: {sum(x['c_cut'] for x in rows)} (Richard's messages {sum(x['cut_user'] for x in rows)}, Grok's messages {sum(x['cut_agent'] for x in rows)}; counted from the original message lengths)")
p(f"  conversations where at least one of Richard's own messages was cut: {sum(1 for x in rows if x['cut_user'] > 0)}")
p(f"  conversations where at least one Grok message was cut: {sum(1 for x in rows if x['cut_agent'] > 0)}")
tot = sum(x['chars_total'] for x in rows); shown = sum(x['chars_shown'] for x in rows)
p(f"  characters in the 120 conversations: {tot:,}; characters kept in the C###.txt views: {shown:,} ({shown / tot:.1%})")
p()
p("By stratum (C###.txt views):")
st = collections.defaultdict(list)
for x in rows: st[x['stratum']].append(x)
for s, xs in st.items():
    p(f"- {s}: {len(xs)} conversations; all turns present in {sum(1 for x in xs if x['c_user'] == x['n_user'] and x['c_agent'] == x['n_agent'])}; "
      f"no message cut in {sum(1 for x in xs if x['c_cut'] == 0)}; at least one message cut in {sum(1 for x in xs if x['c_cut'] > 0)}")
p()
p("Compact views (compact/*.txt):")
p(f"- conversations present: {len(compact)}")
p(f"- conversations with every Richard turn present: {sum(1 for x in rows if x['cv_user'] == x['n_user'])}")
p(f"- conversations with every Grok turn present: {sum(1 for x in rows if x['cv_agent'] == x['n_agent'])}")
p(f"- conversations missing some turns: {sum(1 for x in rows if x['cv_user'] != x['n_user'] or x['cv_agent'] != x['n_agent'])}")
p("Short views (short/*.txt):")
p(f"- conversations present: {len(short)}")
p(f"- conversations with every Richard turn present: {sum(1 for x in rows if x['sv_user'] == x['n_user'])}")
p(f"- conversations with every Grok turn present: {sum(1 for x in rows if x['sv_agent'] == x['n_agent'])}")
p(f"- conversations missing some turns: {sum(1 for x in rows if x['sv_user'] != x['n_user'] or x['sv_agent'] != x['n_agent'])}")
p(f"- conversations whose short view says middle turns were omitted: {sum(1 for x in rows if omitted_user_turns(short.get(x['sid'], '')) > 0)}")
p(f"- Richard turns left out of the short views: {sum(x['n_user'] - x['sv_user'] for x in rows)} of {sum(x['n_user'] for x in rows)}")
p(f"- Grok turns left out of the short views: {sum(x['n_agent'] - x['sv_agent'] for x in rows)} of {sum(x['n_agent'] for x in rows)}")
p()
p("Per-conversation counts (sample id, stratum, turns, turns in C file, messages cut in C file, turns in compact view, turns in short view):")
p("# sample_id\tstratum\tuser_turns\tgrok_turns\tc_user\tc_agent\tc_cut\tcompact_user\tcompact_agent\tshort_user\tshort_agent")
for x in rows:
    p("\t".join(str(v) for v in (x['sid'], x['stratum'], x['n_user'], x['n_agent'], x['c_user'], x['c_agent'], x['c_cut'], x['cv_user'], x['cv_agent'], x['sv_user'], x['sv_agent'])))
open(sys.argv[1], 'w', encoding='utf-8').write("\n".join(out) + "\n")
print(sys.argv[1])
