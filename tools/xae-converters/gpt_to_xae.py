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
"""gpt_to_xae.py - convert a saved or copied OpenAI ChatGPT / GPT conversation
into X Article Editor (XAE) rich HTML, using xae_core.py.

Python 3 standard library only. Deterministic.

Usage:
  python3 gpt_to_xae.py SOURCE.md --title "Title" --out OUTDIR/name

Inputs it understands:
  * copied GPT text / Markdown with speaker lines such as "You said:", "You",
    "Richard wrote:", "ChatGPT said:", "ChatGPT", "GPT produced:", "Assistant";
  * saved ChatGPT share-page HTML (elements carrying data-message-author-role,
    or <article> turns labelled "You said:" / "ChatGPT said:");
  * Markdown or HTML with no speaker labels (treated as one GPT reply).

Math: \\(...\\), \\[...\\], $$...$$ and $...$ are converted to plain Unicode.
Tables (Markdown or HTML) become labeled bullet lists.

Outputs (base = --out): base.xae.html, base.preview.html, base.exceptions.tsv,
base.intermediate.txt, base.txt

Note: as of Dec 22, 2026 this converter has been tested on a realistic
synthetic sample only; a raw GPT share/copy sample from Richard would help
tighten edge cases.
"""
import argparse
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import xae_core as core  # noqa: E402

TOOL = "gpt_to_xae.py"

USER_WORDS = r"(?:You said|You wrote|You|User|Prompt|Richard wrote(?: to [^:\n]{1,40})?|Richard)"
AI_WORDS = r"(?:ChatGPT said|ChatGPT wrote|ChatGPT|GPT[- \w]{0,20}? produced|GPT[- \w]{0,20}? said|GPT[- 0-9A-Za-z.]{0,12}|Assistant|OpenAI)"
LABEL_LINE = re.compile(r"^\s*(?:#{1,6}\s*|\*\*)?\s*(" + USER_WORDS + "|" + AI_WORDS + r")\s*:?\s*(?:\*\*)?\s*(.*)$", re.I)
UI_WORDS = re.compile(r"^(Copy|Share|Regenerate|Good response|Bad response|Read aloud|Edit message|"
                      r"ChatGPT can make mistakes\. Check important info\.|Copy code)\s*$", re.I)
FRONT_MATTER = re.compile(r"\A---\n.*?\n---\n", re.S)


def role_of(word):
    return "user" if re.fullmatch(USER_WORDS, word.strip(), re.I) else "ai"


def split_turns_text(text, log):
    lines = text.split("\n")
    marks = []
    in_fence = False
    for i, l in enumerate(lines):
        if l.strip().startswith(("```", "~~~")):
            in_fence = not in_fence
            continue
        if in_fence:
            continue
        m = LABEL_LINE.match(l)
        if not m:
            continue
        word, rest = m.group(1), m.group(2)
        bare = l.strip().strip("*").strip()
        # a bare word like "You" or "ChatGPT" must be alone on its line;
        # otherwise require a colon, so ordinary sentences are not labels
        if rest and not re.search(r":\s*\**\s*" + re.escape(rest[:10]), l):
            continue
        if not rest and bare.rstrip(":") .lower() != word.lower() and not bare.endswith(":"):
            continue
        if len(l) > 200:
            continue
        marks.append((i, role_of(word), rest))
    if not marks:
        return None
    segs = []
    if marks[0][0] > 0 and any(x.strip() for x in lines[:marks[0][0]]):
        segs.append(("ai", "\n".join(lines[:marks[0][0]])))
    for n, (i, role, rest) in enumerate(marks):
        end = marks[n + 1][0] if n + 1 < len(marks) else len(lines)
        body = ([rest] if rest.strip() else []) + lines[i + 1:end]
        segs.append((role, "\n".join(body)))
    return segs


def html_turns(src, log):
    root = core.parse_html_tree(src)
    found = []

    def walk(n):
        if isinstance(n, str):
            return
        r = n.attrs.get("data-message-author-role")
        if r:
            found.append((r, n))
            return
        for c in n.children:
            walk(c)

    walk(root)
    if not found:
        arts = core._find_all(root, "article")
        for a in arts:
            t = core.node_text(a).strip()
            m = re.match(r"(You said|ChatGPT said)\s*:?", t)
            if m:
                found.append(("user" if m.group(1).startswith("You") else "assistant", a))
    if not found:
        return None
    turns = []
    for n, (r, node) in enumerate(found, 1):
        role = "user" if r == "user" else "ai"
        blocks = core.HtmlBlockWalker(log, "turn %d %s" % (n, role)).run(node)
        turns.append((role, blocks))
    return turns


def clean_math_html(src, log):
    """KaTeX/MathJax in saved HTML is handled by the core HTML walker; here we
    only note nothing. Placeholder for future GPT-specific math markup."""
    return src


def blocks_from_markdown(text, log, where):
    text = core.convert_latex_delimiters(text, log, where)
    lines = []
    in_fence = False
    for l in text.split("\n"):
        if l.strip().startswith(("```", "~~~")):
            in_fence = not in_fence
        if not in_fence and UI_WORDS.match(l.strip()):
            log.add("chrome_removed", where, l.strip(), "GPT interface label removed")
            continue
        lines.append(l)
    return core.parse_markdown_blocks("\n".join(lines), log, where)


def convert(raw, title="", url="", user_label="Richard wrote:", ai_label="GPT produced:"):
    doc = core.Document("openai-gpt", title)
    log = doc.log
    if url:
        doc.header.set("source-url", url)
    raw = raw.replace("\r\n", "\n")
    m = FRONT_MATTER.match(raw)
    if m:
        log.add("front_matter_removed", "top", m.group(0).replace("\n", " ")[:160], "front matter removed")
        raw = raw[m.end():]
    if core.looks_like_html(raw):
        doc.header.set("input-form", "html")
        for tag in ("script", "style", "noscript", "svg"):
            n = len(re.findall(r"<" + tag + r"\b", raw, re.I))
            if n:
                log.add("chrome_removed", "input", "%d <%s> element(s)" % (n, tag), "script/style markup removed")
        ht = html_turns(raw, log)
        if ht:
            doc.header.set("turn-detection", "data-message-author-role / article labels")
            for role, blocks in ht:
                doc.turns.append(core.Turn(role, user_label if role == "user" else ai_label, blocks))
        else:
            blocks = core.parse_html_blocks(raw, log, "html")
            lines = []
            for b in blocks:
                t = core.inline_to_marked(b.html)
                pre = {"h2": "## ", "h3": "### ", "li": "- ", "oli": "1. ", "quote": "> ", "code": ""}.get(b.kind, "")
                if b.kind == "code":
                    lines += ["```", core.inline_text(b.html), "```", ""]
                else:
                    lines += [("  " * b.level) + pre + t, ""]
            segs = split_turns_text("\n".join(lines), log)
            if segs:
                for role, body in segs:
                    doc.turns.append(core.Turn(role, user_label if role == "user" else ai_label,
                                               blocks_from_markdown(body, log, role)))
            else:
                log.add("no_turns_found", "input", "no speaker labels in HTML", "whole input treated as one GPT reply")
                doc.turns.append(core.Turn("ai", ai_label, blocks))
    else:
        doc.header.set("input-form", "text/markdown")
        segs = split_turns_text(raw, log)
        if segs:
            doc.header.set("turn-detection", "speaker labels")
            for n, (role, body) in enumerate(segs, 1):
                doc.turns.append(core.Turn(role, user_label if role == "user" else ai_label,
                                           blocks_from_markdown(body, log, "segment %d %s" % (n, role))))
        else:
            doc.header.set("turn-detection", "none")
            log.add("no_turns_found", "input", "no speaker labels", "whole input treated as one GPT reply")
            doc.turns.append(core.Turn("ai", ai_label, blocks_from_markdown(raw, log, "reply")))
    doc.turns = [t for t in doc.turns if t.blocks or t.role == "user"]
    doc.header.set("turns", str(len(doc.turns)))
    return doc


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    core.add_common_args(ap)
    a = ap.parse_args(argv)
    raw = core.read_input(a.source)
    doc = convert(raw, a.title, a.url, a.user_label or "Richard wrote:",
                  a.ai_label or "GPT produced:")
    return core.finish(doc, a, TOOL, a.source if a.source != "-" else "stdin")


if __name__ == "__main__":
    sys.exit(main())
