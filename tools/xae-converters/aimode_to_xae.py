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
"""aimode_to_xae.py - convert a saved or copied Google Search AI Mode answer or
conversation into X Article Editor (XAE) rich HTML, using xae_core.py.

Python 3 standard library only. Deterministic.

Usage:
  python3 aimode_to_xae.py SOURCE.html --title "Title" --out OUTDIR/name

Inputs it understands:
  * saved Google Search AI Mode HTML (scripts, styles, navigation, side panels
    and buttons are removed and logged);
  * copied AI Mode text / Markdown;
  * HTML copied from an article that already labels turns, e.g.
    "Richard wrote to AI Mode:" / "AI Mode produced:" (the form used in the
    Dec 20, 2026 article "AI Mode to Universal Conversation, Very Many Rocky
    Paths" on richardcollins.org).

Outputs (base = --out): base.xae.html, base.preview.html, base.exceptions.tsv,
base.intermediate.txt, base.txt
"""
import argparse
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import xae_core as core  # noqa: E402

TOOL = "aimode_to_xae.py"

CHROME_TAGS = {"nav", "header", "footer", "aside"}
CHROME_ROLES = {"navigation", "banner", "contentinfo", "complementary", "search", "dialog", "menu", "menubar", "tablist"}
UI_WORDS = re.compile(r"^(Show more|Show less|Show all|Dive deeper in AI Mode|Ask anything|Listen|Export|Copy|"
                      r"Good response|Bad response|Share|More|Regenerate|Search|Images|Videos|News|Maps|"
                      r"All|Shopping|Forums|Books|Flights|Finance|Tools|Feedback|Learn more|AI Mode)\s*$", re.I)
LABEL_RE = re.compile(r"^\s*(Richard wrote(?: to [^:]{1,40})?|You said|You asked|You|AI Mode produced|AI Mode said|"
                      r"AI Mode|Gemini(?: Neon[^-:]{0,30})? produced|Search)\s*:\s*", re.I)
FRONT_MATTER = re.compile(r"\A---\n.*?\n---\n", re.S)


def is_chrome(node):
    if node.tag in CHROME_TAGS:
        return True
    role = (node.attrs.get("role") or "").lower()
    if role in CHROME_ROLES:
        return True
    if node.attrs.get("aria-hidden") == "true" and not core.node_text(node).strip():
        return True
    return False


def strip_front_matter(raw, log):
    m = FRONT_MATTER.match(raw)
    if m:
        t = re.search(r'^title:\s*"?(.*?)"?\s*$', m.group(0), re.M)
        log.add("front_matter_removed", "top", m.group(0).replace("\n", " ")[:160],
                "article front matter removed from body")
        return raw[m.end():], (t.group(1) if t else "")
    return raw, ""


def split_label(block):
    """If a block starts with a speaker label (possibly bold), return
    (role, label, remaining_html)."""
    text = core.inline_text(block.html)
    m = LABEL_RE.match(text)
    if not m:
        return None
    label = m.group(1).strip()
    role = "ai" if re.match(r"(AI Mode|Gemini)", label, re.I) else "user"
    # remove the label (and surrounding bold tags) from the inline HTML
    h = block.html
    plain_prefix_len = m.end()
    # walk characters of the HTML, counting only text characters
    out = []
    count = 0
    i = 0
    while i < len(h) and count < plain_prefix_len:
        if h[i] == "<":
            j = h.find(">", i)
            i = j + 1
            continue
        if h[i] == "&":
            j = h.find(";", i)
            if 0 < j - i <= 10:
                i = j + 1
                count += 1
                continue
        i += 1
        count += 1
    rest = h[i:]
    # drop now-unbalanced closing tags at the start
    rest = re.sub(r"^(?:\s*</(?:strong|em|b|i)>)+", "", rest)
    # drop unbalanced opening tags left behind
    for tag in ("strong", "em"):
        if rest.count("</" + tag + ">") > rest.count("<" + tag + ">"):
            rest = re.sub(r"</" + tag + ">", "", rest, count=rest.count("</" + tag + ">") - rest.count("<" + tag + ">"))
    return role, label, rest.strip()


def convert(raw, title="", url="", user_label="Richard wrote:", ai_label="AI Mode produced:"):
    doc = core.Document("google-search-ai-mode", title)
    log = doc.log
    if url:
        doc.header.set("source-url", url)
    raw = raw.replace("\r\n", "\n")
    raw, fm_title = strip_front_matter(raw, log)
    if core.looks_like_html(raw):
        doc.header.set("input-form", "html")
        # log removed scripts/styles
        for tag in ("script", "style", "noscript", "svg"):
            n = len(re.findall(r"<" + tag + r"\b", raw, re.I))
            if n:
                log.add("chrome_removed", "input", "%d <%s> element(s)" % (n, tag), "script/style/interface markup removed")
        blocks = core.parse_html_blocks(raw, log, "html", skip_predicate=is_chrome)
    else:
        doc.header.set("input-form", "text")
        text = core.convert_latex_delimiters(raw, log, "text") if re.search(r"\\\(|\\\[|\$\$", raw) else raw
        blocks = core.parse_markdown_blocks(text, log, "text")

    # remove UI-only lines and camera emoji placeholders for images
    kept = []
    for b in blocks:
        t = core.inline_text(b.html).strip()
        if UI_WORDS.match(t):
            log.add("chrome_removed", "block", t[:80], "AI Mode interface label removed")
            continue
        if "📷" in t:
            log.add("image_omitted", "block", t[-80:],
                    "camera icon marks an image in the AI Mode answer; icon removed, upload the image in X Article Editor by hand")
            b.html = b.html.replace("📷", "").rstrip()
            if not core.inline_text(b.html).strip():
                continue
        kept.append(b)
    blocks = kept

    # split into turns by speaker labels
    turns = []
    cur = None
    labelled = False
    for b in blocks:
        sp = split_label(b) if b.kind in ("p", "h2", "h3") else None
        if sp:
            labelled = True
            role, label, rest = sp
            cur = core.Turn(role, user_label if role == "user" else ai_label)
            turns.append(cur)
            if core.inline_text(rest).strip():
                cur.blocks.append(core.Block("p", rest))
            continue
        if cur is None:
            cur = core.Turn("ai" if not labelled else "document", ai_label)
            turns.append(cur)
        cur.blocks.append(b)
    if not labelled:
        log.add("no_speaker_labels", "input", "no 'Richard wrote to AI Mode:' / 'AI Mode produced:' labels",
                "whole input treated as AI Mode answer text")
        for t in turns:
            t.role = "ai"
    doc.turns = [t for t in turns if t.blocks]
    if not title and fm_title:
        doc.header.set("title", fm_title)
    doc.header.set("turns", str(len(doc.turns)))
    return doc


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    core.add_common_args(ap)
    a = ap.parse_args(argv)
    raw = core.read_input(a.source)
    doc = convert(raw, a.title, a.url, a.user_label or "Richard wrote:",
                  a.ai_label or "AI Mode produced:")
    return core.finish(doc, a, TOOL, a.source if a.source != "-" else "stdin")


if __name__ == "__main__":
    sys.exit(main())
