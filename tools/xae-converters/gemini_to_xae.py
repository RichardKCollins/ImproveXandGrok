#!/usr/bin/env python3
# MIT License
#
# Copyright (c) 2026 Richard Collins, The Internet Foundation
#
# Permission is hereby granted, free of charge, to any person obtaining a copy
# of this software and associated documentation files (the "Software"), to deal
# in the Software without restriction, including without limitation the rights
# to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
# copies of the Software, and to permit persons to whom the Software is
# furnished to do so, subject to the following conditions:
#
# The above copyright notice and this permission notice shall be included in all
# copies or substantial portions of the Software.
#
# THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
# IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
# FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
# AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
# LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
# OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
# SOFTWARE.
"""gemini_to_xae.py - convert a saved or copied Google Gemini conversation into
X Article Editor (XAE) rich HTML, using the shared core xae_core.py.

Python 3 standard library only. Deterministic.

Usage:
  python3 gemini_to_xae.py SOURCE.txt --title "Title" --out OUTDIR/name

Inputs it understands:
  * a text fetch of a Gemini share page (lines "##### You said ..."), as used
    for "Galaxy Expansion Limits" on Dec 20, 2026;
  * copied plain text / Markdown with speaker lines such as "Richard wrote:",
    "You said", "You", "Gemini said", "Gemini";
  * saved Gemini share-page HTML (<user-query> / <model-response> elements).

Outputs (base = --out):
  base.xae.html          XAE-ready rich HTML fragment
  base.preview.html      standalone preview page with copy button
  base.exceptions.tsv    '#'-header TSV exception log
  base.intermediate.txt  '#'-header line-tagged universal intermediate
  base.txt               plain-text version
"""
import argparse
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import xae_core as core  # noqa: E402

TOOL = "gemini_to_xae.py"

CITATION_BADGES = {"Reddit", "SciTechDaily", "arXiv", "CosmoSim", "Wikipedia",
                   "ResearchGate", "NASA", "CO Meeting Organizer", "YouTube",
                   "Google Scholar", "PubMed", "Nature", "ScienceDaily"}
CITMARK = "\x02CITATION\x02"

USER_LABEL_RE = re.compile(r"^\s*(?:#{1,6}\s*)?(Richard wrote(?: to Gemini)?|You said|You|User|Prompt)\s*:?\s*(.*)$", re.I)
AI_LABEL_RE = re.compile(r"^\s*(?:#{1,6}\s*)?(Gemini(?: said| produced| wrote)?|Model|Assistant|Response)\s*:?\s*(.*)$", re.I)


def strip_front_matter_chrome(lines, log, title_holder):
    """Drop share-page chrome at the top; remember the page title."""
    out = []
    for l in lines:
        t = l.strip().lstrip(core.LRM).strip()
        if t.startswith("Page image:"):
            log.add("chrome_removed", "top", t[:120], "share-page chrome removed")
            continue
        if t == "Gemini - direct access to Google AI":
            log.add("chrome_removed", "top", t, "share-page chrome removed")
            continue
        if t.startswith("Created with ") and " Published " in t:
            log.add("chrome_removed", "top", t[:160], "share-page creation/publication line removed")
            continue
        if t.startswith("# ") and not title_holder[0]:
            title_holder[0] = t[2:].strip()
            continue
        out.append(l)
    return out


def split_turns_fetch(lines, log):
    starts = [i for i, l in enumerate(lines) if l.strip().startswith("##### You said")]
    turns = []
    for n, s in enumerate(starts):
        end = starts[n + 1] if n + 1 < len(starts) else len(lines)
        body = lines[s + 1:end]
        k = 0
        while k < len(body) and not body[k].strip():
            k += 1
        user = []
        while k < len(body) and body[k].strip():
            user.append(body[k].strip())
            k += 1
        turns.append((" ".join(user), body[k:]))
    return turns


def split_turns_labels(lines, log):
    """Copied text with speaker label lines. Returns list of (user, reply_lines) or None."""
    marks = []
    for i, l in enumerate(lines):
        t = l.strip()
        if not t or len(t) > 400:
            continue
        mu = USER_LABEL_RE.match(t)
        ma = AI_LABEL_RE.match(t)
        if mu and (t.rstrip().endswith(":") or mu.group(2) or t.lower() in ("you", "user")):
            marks.append((i, "user", mu.group(2)))
        elif ma and (t.rstrip().endswith(":") or ma.group(2) or t.lower() in ("gemini",)):
            marks.append((i, "ai", ma.group(2)))
    if not any(r == "user" for _, r, _ in marks):
        return None
    turns = []
    cur_user, cur_reply, state = None, [], None
    for n, (i, role, rest) in enumerate(marks):
        end = marks[n + 1][0] if n + 1 < len(marks) else len(lines)
        body = ([rest] if rest else []) + lines[i + 1:end]
        if role == "user":
            if cur_user is not None:
                turns.append((cur_user, cur_reply))
            # user text: label remainder plus following lines
            cur_user = "\n".join(x for x in body).strip()
            cur_reply = []
        else:
            cur_reply = body
    if cur_user is not None:
        turns.append((cur_user, cur_reply))
    return turns


def classify_noise(lines, log, where):
    out = []
    i = 0
    n = len(lines)
    while i < n:
        l = lines[i]
        t = l.strip()
        if t in CITATION_BADGES:
            log.add("citation_badge_removed", where, t, "standalone source badge removed")
            out.append(CITMARK)
            i += 1
            continue
        if t.startswith("Opens in a new window"):
            block = [t]
            j = i + 1
            captions = 0
            while j < n and captions < 2:
                if not lines[j].strip():
                    j += 1
                    continue
                if "Source:" in lines[j]:
                    block.append(lines[j].strip())
                    captions += 1
                    j += 1
                    if not block[-1].startswith("Source:"):
                        break
                    continue
                break
            desc = " / ".join(b for b in block if b != "Opens in a new window").strip(" /")
            log.add("image_omitted", where, desc[:200] or "image",
                    "image cannot travel on clipboard paste; note left in text, upload it in X Article Editor by hand")
            out.append("")
            out.append("[Image in the Gemini conversation" + (": " + desc if desc else "") + ". Not included; upload by hand.]")
            out.append("")
            i = j
            continue
        if t.startswith("Source: Made with Google AI"):
            i += 1
            continue
        if t.startswith("If you want to ") and t.endswith(":"):
            chips = [t]
            j = i + 1
            while j < n:
                if not lines[j].strip():
                    j += 1
                    continue
                if lines[j].startswith(" ") and not lines[j].strip().startswith("If you want"):
                    chips.append(lines[j].strip())
                    j += 1
                    continue
                break
            rest = [x for x in lines[j:] if x.strip()]
            if not rest:
                log.add("suggestion_chips_removed", where, " / ".join(chips)[:200],
                        "trailing suggested follow-up questions removed")
                break
        out.append(l.replace("<sup>?</sup>", ""))
        i += 1
    return out


def _kind_of(line):
    t = line.strip()
    if t == CITMARK:
        return "cit", t
    if t.startswith("[Image in the Gemini conversation"):
        return "note", t
    if t.startswith("|"):
        return "table", t
    if t.startswith("#"):
        return "heading", t
    if re.match(r"^(- |\* |• )", t):
        return "ul", t
    if re.match(r"^\d+[.)] ", t):
        return "ol", t
    return "p", t


def _is_display_equation(t):
    if not re.search(r"[=≃≈]", t) or re.search(r"[.!?:]$", t):
        return False
    words = [w for w in re.findall(r"[A-Za-z]{3,}", t) if w not in ("det", "const")]
    return not words


def join_fragments(lines, log, where):
    """The text fetch puts every paragraph, list item and table row on its own
    line, and splits sentences around inline math/citations. Rejoin fragments."""
    raw_units = []
    pending_blank = True
    for l in lines:
        if not l.strip():
            pending_blank = True
            continue
        kind, t = _kind_of(l)
        raw_units.append({"kind": kind, "text": t, "lead": l.startswith(" ")})
        pending_blank = False
    for n, u in enumerate(raw_units):
        u["cit"] = n + 1 < len(raw_units) and raw_units[n + 1]["kind"] == "cit"
    raw_units = [u for u in raw_units if u["kind"] != "cit"]
    merged = []
    joined = 0
    for u in raw_units:
        prev = merged[-1] if merged else None
        if prev and u["kind"] == "p" and prev["kind"] in ("p", "ul", "ol"):
            t, pt = u["text"], prev["text"]
            ends = bool(re.search(r"[.!?:;)\"”]$", pt))
            cont = False
            if u["lead"] or t[0] in ",;—)":
                cont = True
            elif not ends:
                cont = True
            elif prev["kind"] in ("ul", "ol") and (u["cit"] or pt.endswith(":")):
                cont = True
            elif pt.endswith(";"):
                cont = True
            if cont and prev["kind"] == "p" and not u["lead"] and t[0] not in ",;—)" \
                    and _is_display_equation(pt) and (t[0].isupper() or t[0] in "([\"'“"):
                cont = False
            if cont:
                if pt.endswith(("(", "—", "–")) or t.startswith((",", ")", ".", ";")):
                    prev["text"] = pt + t
                else:
                    prev["text"] = pt + " " + t
                joined += 1
                prev["cit"] = u["cit"]
                continue
        merged.append(dict(u))
    if joined:
        log.add("fragments_rejoined", where, "%d fragment(s)" % joined,
                "sentence pieces split by inline math/citations joined back into their paragraph or list item")
    out = []
    for u in merged:
        t = re.sub(r"(?<=\w) +—(?=\w)", "—", u["text"])
        out.append(t)
        out.append("")
    return out


def blocks_from_text(text, log, where, fetch_style):
    text = core.dedupe_gemini_math(text, log, where)
    text = core.convert_latex_delimiters(text, log, where) if ("\\(" in text or "\\[" in text) else text
    lines = text.split("\n")
    lines = classify_noise(lines, log, where)
    if fetch_style:
        lines = join_fragments(lines, log, where)
    blocks = core.parse_markdown_blocks("\n".join(lines), log, where)
    for b in blocks:
        if b.kind == "p" and core.inline_text(b.html).startswith("[Image in the Gemini conversation"):
            b.kind = "note"
        # Only touch blocks that show flattened-math marks (ZWSP) or the
        # spaced "1 0- 27" scientific-notation pattern; otherwise ordinary
        # text such as "A 3-axis" would be changed.
        if "\u200b" in b.html or re.search(r"\b1 0(?:\u2212 ?| )\d+\b", b.html):
            fixed = core.fix_flat_math(b.html)
        else:
            fixed = b.html
        if core.inline_text(fixed) != core.inline_text(b.html).replace("\u200b", ""):
            log.add("flat_math_repaired", where, core.inline_text(b.html)[:100],
                    "flattened math spacing repaired: " + core.inline_text(fixed)[:100])
        b.html = fixed
    return blocks


# ----------------------------------------------------------- HTML input ----

def html_to_turns(src, log):
    root = core.parse_html_tree(src)
    users = core._find_all(root, "user-query")
    models = core._find_all(root, "model-response")
    if not users:
        return None
    turns = []
    for n, u in enumerate(users):
        ublocks = core.HtmlBlockWalker(log, "turn %d user" % (n + 1)).run(u)
        mblocks = []
        if n < len(models):
            mblocks = core.HtmlBlockWalker(log, "turn %d Gemini" % (n + 1)).run(models[n])
        turns.append((ublocks, mblocks))
    return turns


def convert(raw, title="", url="", user_label="Richard wrote:", ai_label="Gemini produced:"):
    doc = core.Document("gemini", title)
    log = doc.log
    if url:
        doc.header.set("source-url", url)
    turns_html = None
    if core.looks_like_html(raw) and ("<user-query" in raw or "<model-response" in raw):
        turns_html = html_to_turns(raw, log)
        doc.header.set("input-form", "html")
    if turns_html is not None:
        for n, (ub, mb) in enumerate(turns_html, 1):
            doc.turns.append(core.Turn("user", user_label, ub))
            doc.turns.append(core.Turn("ai", ai_label, mb))
    else:
        if core.looks_like_html(raw):
            doc.header.set("input-form", "html (generic)")
            blocks = core.parse_html_blocks(raw, log, "html")
            # turn blocks back into text lines with Markdown marks, keeping structure
            lines = []
            for b in blocks:
                t = core.inline_to_marked(b.html)
                pre = {"h2": "## ", "h3": "### ", "li": "- ", "oli": "1. ", "quote": "> "}.get(b.kind, "")
                lines += [pre + t, ""]
            raw = "\n".join(lines)
            log.add("html_generic", "input", "HTML without <user-query> elements",
                    "read as generic HTML and converted block by block")
        else:
            doc.header.set("input-form", "text")
        lines = raw.replace("\r\n", "\n").split("\n")
        title_holder = [title]
        lines = strip_front_matter_chrome(lines, log, title_holder)
        if not title and title_holder[0]:
            doc.header.set("title", title_holder[0])
        fetch_style = any(l.strip().startswith("##### You said") for l in lines)
        if fetch_style:
            pairs = split_turns_fetch(lines, log)
            doc.header.set("turn-detection", "##### You said")
        else:
            pairs = split_turns_labels(lines, log)
            doc.header.set("turn-detection", "speaker labels" if pairs else "none")
        if not pairs:
            log.add("no_turns_found", "input", "no '##### You said' or speaker labels",
                    "whole input treated as one Gemini reply")
            pairs = [("", lines)]
        for n, (user, reply) in enumerate(pairs, 1):
            if user:
                ub = blocks_from_text(user, log, "turn %d Richard" % n, False)
                doc.turns.append(core.Turn("user", user_label, ub))
            rb = blocks_from_text("\n".join(reply), log, "turn %d Gemini" % n, fetch_style)
            doc.turns.append(core.Turn("ai", ai_label, rb))
    return doc


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    core.add_common_args(ap)
    a = ap.parse_args(argv)
    raw = core.read_input(a.source)
    doc = convert(raw, a.title, a.url, a.user_label or "Richard wrote:",
                  a.ai_label or "Gemini produced:")
    return core.finish(doc, a, TOOL, a.source if a.source != "-" else "stdin")


if __name__ == "__main__":
    sys.exit(main())
