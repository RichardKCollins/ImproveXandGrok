#!/usr/bin/env python3
"""Evidence for item a: the IQ pair count in Turns 32 and 33 of
'Identifying an MSI.SDR Board, Gravitational Energy Density'.

Reads only public files:
  1. the Markdown source of the article on richardcollins.org, at the revision before the
     correction of January 1, 2027 (6dfcb35), so the original wording is checked;
  2. the same file at the current revision, to show the quoted text is unchanged.
If a copy is already in ./inputs/, it is used; otherwise the file is downloaded.
Standard library only. Writes its report to the file named on the command line.

Usage: python3 sdr_evidence.py OUTPUT.txt
"""
import hashlib, re, sys, urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
INPUTS = HERE / "inputs"
SOURCES = {
    "article-before-correction-6dfcb35.md":
        "https://raw.githubusercontent.com/RichardKCollins/richardcollins.org/6dfcb3575d7e48a2d329fed0c750e8420b7aff67/content/x-articles/2026-12-28-gravitational-energy-density.md",
    "article-current.md":
        "https://raw.githubusercontent.com/RichardKCollins/richardcollins.org/main/content/x-articles/2026-12-28-gravitational-energy-density.md",
}

def get(name):
    p = INPUTS / name
    if not p.exists():
        INPUTS.mkdir(exist_ok=True)
        urllib.request.urlretrieve(SOURCES[name], p)
    return p.read_bytes()

out = []
def p(s=""):
    out.append(s)

texts = {}
p("# Item a: SDR sample count, evidence and calculation")
p()
p("Inputs (public):")
for name, url in SOURCES.items():
    b = get(name)
    texts[name] = b.decode("utf-8")
    p(f"- {name}: {url}")
    p(f"  sha256 {hashlib.sha256(b).hexdigest()}, {len(b)} bytes")
p()

before = texts["article-before-correction-6dfcb35.md"]
current = texts["article-current.md"]

p("Occurrences of the figures in the article before the correction:")
for s in ["5,410,914,304", "5410914304", "54,109,143,040", "206,410", "15.0302", "3,600.017"]:
    p(f"- '{s}': {before.count(s)}")
p()

# Quoted lines of Turns 32 and 33, printed exactly as published
p("Lines in Turns 32 and 33 that give the count (exact text, before the correction):")
for line in before.split("\n"):
    if "5,410,914,304" in line or "5410914304" in line:
        p("  " + line.strip())
p()

# The four progress lines of the same 3,600 s run, transcribed by Gemini in Turn 14
m = re.search(r"pts = \[(.*?)\]", before, re.S)
pts = []
if m:
    for t, r, pr, eff in re.findall(r"\(([\d.]+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)", m.group(1)):
        pts.append((float(t), int(r), int(pr), float(eff)))
p("Progress lines of the same 3,600 s run, from the code block in Turn 14 (read from the file by this program):")
for t, r, pr, eff in pts:
    p(f"- t={t} s, reads={r}, pairs={pr}, pairs/reads={pr / r}, shown eff={eff}")
p()

# Final-run figures, read from the text
def grab(pattern):
    mm = re.search(pattern, before)
    return mm.group(1) if mm else None
reads = int(grab(r"`(\d{3},\d{3})` reads in").replace(",", ""))
elapsed = float(grab(r"reads in `(\d,\d{3}\.\d{3}) s`").replace(",", ""))
published = int(grab(r"across \*\*`(\d,\d{3},\d{3},\d{3})`\*\* IQ pairs").replace(",", ""))
rate_txt = grab(r"at `(\d+\.\d{4}) MSPS`")
rate = float(rate_txt) * 1e6
buf = re.search(r"buf = (\d+)", before)
block = int(buf.group(1))

p("Final-run figures, read from the text by this program:")
p(f"- reads = {reads}")
p(f"- elapsed = {elapsed} s")
p(f"- published pairs = {published}")
p(f"- stated effective rate = {rate_txt} MSPS")
p(f"- buffer size 'buf = {block}' in Turn 14 = {block} pairs per read")
p()

p("Calculation:")
p(f"- published pairs / reads = {published} / {reads} = {published / reads}")
p(f"- published pairs / elapsed = {published} / {elapsed} = {published / elapsed:.2f} pairs/s = {published / elapsed / 1e6:.4f} MSPS")
p(f"- reads x pairs per read = {reads} x {block} = {reads * block}")
p(f"- reads x pairs per read / elapsed = {reads * block} / {elapsed} = {reads * block / elapsed / 1e6:.4f} MSPS")
p(f"- stated rate x elapsed = {rate_txt} MSPS x {elapsed} s = {rate * elapsed:.0f} pairs")
p(f"- (reads x pairs per read) / published pairs = {reads * block} / {published} = {reads * block / published}")
if pts:
    lt, lr, lp, _ = pts[-1]
    p(f"- reads growth from t={lt} s to the end = {reads} / {lr} = {reads / lr:.3f}")
    p(f"- time growth = {elapsed} / {lt} = {elapsed / lt:.3f}")
    p(f"- pairs growth if final count is {reads * block} = {reads * block} / {lp} = {reads * block / lp:.3f}")
    p(f"- pairs growth if final count is {published} = {published} / {lp} = {published / lp:.3f}")
p()

p("Is the quoted text unchanged after the correction?")
quoted = [l for l in before.split("\n") if "5,410,914,304" in l or "5410914304" in l]
p(f"- quoted lines found before the correction: {len(quoted)}")
p(f"- of these, present unchanged in the current file: {sum(1 for l in quoted if l in current.split(chr(10)))}")
p(f"- current file has a Corrections section: {'yes' if '## Corrections' in current else 'no'}")

Path(sys.argv[1]).write_text("\n".join(out) + "\n", encoding="utf-8")
print(f"Wrote {sys.argv[1]}")
