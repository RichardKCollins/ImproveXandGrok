#!/usr/bin/env python3
"""Evidence for item c: how complete the reading views of the 120 sampled Grok conversations were.

Input: grok-120-reading-view-counts.tsv, in this folder. It holds one row per sampled
conversation, with counts only: no conversation text, titles, ids, or dates.
The rows were produced by grok120_private_extract.py from Richard Collins's private
working files of December 30, 2026. Those files are not published.
Standard library only.

Usage: python3 grok120_counts_evidence.py OUTPUT.txt
"""
import collections, hashlib, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SRC = HERE / "grok-120-reading-view-counts.tsv"
lines = [l for l in SRC.read_text(encoding="utf-8").split("\n") if l and (not l.startswith("#") or l.startswith("# sample_id"))]
h = lines[0].lstrip("# ").split("\t")
rows = [dict(zip(h, l.split("\t"))) for l in lines[1:]]
for r in rows:
    for k in h[2:]:
        r[k] = int(r[k])

out = []
def p(s=""):
    out.append(s)

n = len(rows)
p("# Item c: 120 sampled Grok conversations, completeness of the reading views")
p()
p(f"Input: {SRC.name}, sha256 {hashlib.sha256(SRC.read_bytes()).hexdigest()}, {n} conversations")
p()
p("Columns: user_turns and grok_turns are the turns in the conversation in the archive.")
p("c_* are the turns and cut messages in the per-conversation reading file C###.txt.")
p("compact_* and short_* are the turns present in the compact and short views.")
p()
p(f"Sampled conversations: {n}")
p("Strata: " + ", ".join(f"{s} {c}" for s, c in collections.Counter(r['stratum'] for r in rows).items()))
p()
allc = [r for r in rows if r["c_user"] == r["user_turns"] and r["c_agent"] == r["grok_turns"]]
nocut = [r for r in rows if r["c_cut"] == 0]
cut = [r for r in rows if r["c_cut"] > 0]
p("Per-conversation reading files (C###.txt):")
p(f"- contain every turn of the conversation: {len(allc)} of {n}")
p(f"- no message cut short: {len(nocut)} of {n}")
p(f"- at least one message cut short: {len(cut)} of {n}")
p(f"- messages cut short, total: {sum(r['c_cut'] for r in rows)}")
p()
p("By stratum (per-conversation reading files):")
for s in dict.fromkeys(r["stratum"] for r in rows):
    xs = [r for r in rows if r["stratum"] == s]
    p(f"- {s}: {len(xs)} conversations; every turn present in {sum(1 for r in xs if r['c_user'] == r['user_turns'] and r['c_agent'] == r['grok_turns'])}; "
      f"no message cut in {sum(1 for r in xs if r['c_cut'] == 0)}; at least one message cut in {sum(1 for r in xs if r['c_cut'] > 0)}")
p()
for view in ("compact", "short"):
    full = [r for r in rows if r[f"{view}_user"] == r["user_turns"] and r[f"{view}_agent"] == r["grok_turns"]]
    p(f"{view.capitalize()} views:")
    p(f"- every Richard turn present: {sum(1 for r in rows if r[f'{view}_user'] == r['user_turns'])} of {n}")
    p(f"- every Grok turn present: {sum(1 for r in rows if r[f'{view}_agent'] == r['grok_turns'])} of {n}")
    p(f"- every turn present: {len(full)} of {n}")
    p(f"- some turns left out: {n - len(full)} of {n}")
    p(f"- Richard turns left out: {sum(r['user_turns'] - r[f'{view}_user'] for r in rows)} of {sum(r['user_turns'] for r in rows)}")
    p(f"- Grok turns left out: {sum(r['grok_turns'] - r[f'{view}_agent'] for r in rows)} of {sum(r['grok_turns'] for r in rows)}")
    p()
p("Turns in the 120 conversations: "
  f"Richard {sum(r['user_turns'] for r in rows)}, Grok {sum(r['grok_turns'] for r in rows)}")

Path(sys.argv[1]).write_text("\n".join(out) + "\n", encoding="utf-8")
print(f"Wrote {sys.argv[1]}")
