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
"""xae_core.py - shared core for the X Article Editor (XAE) converter toolkit.

Python 3 standard library only. Deterministic: same input gives same output.

Pipeline (every source converter uses the same steps):

  source text/HTML (Gemini, Google Search AI Mode, OpenAI GPT)
      -> source adapter (gemini_to_xae.py / aimode_to_xae.py / gpt_to_xae.py)
      -> shared intermediate document: MetadataHeader + Turns + Blocks
      -> xae_core writers:
           1. XAE-ready rich HTML fragment (clean <p>, <h2>, <h3>, <ul>, <ol>,
              <blockquote>, <strong>, <em>, <a href>)
           2. standalone preview HTML page with a one-click
              "Copy Rich HTML for X Article Editor" button
           3. self-describing '#'-header TSV exception log
           4. '#'-header line-tagged universal intermediate preview (no JSON)

The math section below (LaTeX to Unicode, and the check that removes the
rendered duplicate copy Gemini writes after $...$) is adapted from
richardcollins.org scripts/lossless/gemini_to_x_article_draft.py, which
converted the Gemini conversation "Galaxy Expansion Limits" on Dec 20, 2026.
"""
import html as html_mod
import re
from html.parser import HTMLParser

VERSION = "1.0"
ZWSP = "\u200b"
LRM = "\u200e"

# ---------------------------------------------------------------- math ----

GREEK = {
    "alpha": "α", "beta": "β", "gamma": "γ", "delta": "δ", "epsilon": "ε",
    "zeta": "ζ", "eta": "η", "theta": "θ", "iota": "ι", "kappa": "κ",
    "lambda": "λ", "mu": "μ", "nu": "ν", "xi": "ξ", "pi": "π", "rho": "ρ",
    "sigma": "σ", "tau": "τ", "upsilon": "υ", "phi": "φ", "chi": "χ",
    "psi": "ψ", "omega": "ω", "Gamma": "Γ", "Delta": "Δ", "Theta": "Θ",
    "Lambda": "Λ", "Xi": "Ξ", "Pi": "Π", "Sigma": "Σ", "Phi": "Φ",
    "Psi": "Ψ", "Omega": "Ω",
}
SYMBOLS = {
    "nabla": "∇", "cdot": "·", "times": "×", "approx": "≈", "simeq": "≃",
    "sim": "∼", "propto": "∝", "le": "≤", "leq": "≤", "ge": "≥", "geq": "≥",
    "dots": "…", "ldots": "…", "partial": "∂", "infty": "∞", "pm": "±", "langle": "⟨", "rangle": "⟩", "times": "×", "sum": "∑", "times": "×",
}
SUB = dict(zip("0123456789+-=()aehijklmnoprstuvx",
               "₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓ"))
SUP = dict(zip("0123456789+-=()in", "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁱⁿ"))
SUP.update({"−": "⁻"})


class MathError(Exception):
    pass


def _script(arg, table, marker):
    """Render a sub/superscript: Unicode if every char maps, else marker form."""
    if arg and all(c in table for c in arg):
        return "".join(table[c] for c in arg)
    if len(arg) == 1 or (arg.startswith("(") and arg.endswith(")")):
        return marker + arg
    return marker + "(" + arg + ")"


def _tokens(src):
    out, i = [], 0
    while i < len(src):
        c = src[i]
        if c == "\\":
            m = re.match(r"\\([A-Za-z]+)", src[i:])
            if m:
                out.append(("cmd", m.group(1)))
                i += len(m.group(0))
                continue
            out.append(("chr", src[i + 1]))
            i += 2
            continue
        if c in "_^":
            out.append(("script", c))
        elif c in "{}":
            out.append((c, c))
        else:
            out.append(("chr", c))
        i += 1
    return out


class _Parser:
    def __init__(self, toks):
        self.t = toks
        self.i = 0

    def peek(self):
        return self.t[self.i] if self.i < len(self.t) else None

    def take(self):
        tok = self.peek()
        self.i += 1
        return tok

    def group(self):
        """Argument: a {...} group, a command, or a single character."""
        tok = self.peek()
        if tok is None:
            raise MathError("missing argument")
        if tok[0] == "{":
            self.take()
            s = self.seq(stop="}")
            if self.peek() is None or self.peek()[0] != "}":
                raise MathError("unbalanced brace")
            self.take()
            return s
        return self.atom()

    def atom(self):
        tok = self.take()
        kind, val = tok
        if kind == "cmd":
            if val in ("frac", "dfrac", "tfrac"):
                a = self.group().strip()
                b = self.group().strip()
                def wrapped(x):
                    return x.startswith("(") and x.endswith(")") and x.count("(") == 1 + x[1:-1].count("(") - 0 and _outer_parens(x)
                if (not re.fullmatch(r"[\wͰ-Ͽ⁰-₟]+", a) or re.search(r"[+\-−]", a)) and not wrapped(a):
                    a = "(" + a + ")"
                if not re.fullmatch(r"[\wͰ-Ͽ⁰-₟]+", b) and not wrapped(b):
                    b = "(" + b + ")"
                return a + "/" + b
            if val == "dot":
                return self.group().strip() + "˙"
            if val in ("left", "right"):
                nxt = self.take()
                if nxt is None:
                    return ""
                return "" if nxt[1] == "." else nxt[1]
            if val in ("det", "log", "exp", "sin", "cos"):
                return val
            if val in ("mathbf", "mathrm", "mathcal", "mathit", "boldsymbol", "text", "textrm"):
                g = self.group()
                return g if val in ("text", "textrm") else g.strip()
            if val in GREEK:
                return GREEK[val]
            if val in SYMBOLS:
                return SYMBOLS[val]
            if val in ("quad", "qquad", ",", ";", ":", " "):
                return " "
            raise MathError("unknown command \\" + val)
        if kind == "{":
            s = self.seq(stop="}")
            if self.peek() is None or self.peek()[0] != "}":
                raise MathError("unbalanced brace")
            self.take()
            return s
        if kind == "}":
            raise MathError("stray }")
        if kind == "script":
            raise MathError("stray script marker")
        return val

    def seq(self, stop=None):
        parts = []  # list of [text, had_space_before]
        while self.peek() is not None and not (stop and self.peek()[0] == stop):
            tok = self.peek()
            if tok[0] == "script":
                self.take()
                arg = self.group().strip()
                if not parts:
                    parts.append(["", False])
                if tok[1] == "_":
                    parts[-1][0] += _script(arg, SUB, "_")
                else:
                    parts[-1][0] += _script(arg, SUP, "^")
                continue
            spaced = tok[0] == "cmd" and tok[1] in SYMBOLS and tok[1] not in ("dots", "ldots")
            s = self.atom()
            if tok[1] == "partial":
                spaced = False
            if spaced:
                parts.append([s, True])
                parts.append(["", True])  # mark next as spaced
                continue
            if parts and parts[-1][0] == "" and parts[-1][1] and len(parts) > 0 and s != "":
                parts[-1] = [s, True]
                continue
            parts.append([s, False])
        text = ""
        prev_spaced = False
        for s, sp in parts:
            if s == "":
                prev_spaced = prev_spaced or sp
                continue
            if text and (sp or prev_spaced) and not text.endswith(" "):
                text += " "
            text += s
            prev_spaced = False
        return text


def _outer_parens(x):
    if not (x.startswith("(") and x.endswith(")")):
        return False
    depth = 0
    for n, ch in enumerate(x):
        if ch == "(":
            depth += 1
        elif ch == ")":
            depth -= 1
            if depth == 0 and n != len(x) - 1:
                return False
    return depth == 0


def latex_to_unicode(src):
    p = _Parser(_tokens(src))
    s = p.seq()
    if p.peek() is not None:
        raise MathError("trailing tokens in " + src)
    s = re.sub(r"\s+", " ", s).strip()
    s = re.sub(r"\s+([,;.])", r"\1", s)
    s = re.sub(r"\s+_", "_", s)
    s = re.sub(r"([∑∏∫])\s+", r"\1", s)
    s = s.replace("-", "−")
    s = re.sub(r"([⁰¹²³⁴⁵⁶⁷⁸⁹])([A-Za-z])", r"\1 \2", s)
    s = re.sub(r"⟨\s+", "⟨", s)
    s = re.sub(r"\s+⟩", "⟩", s)
    s = re.sub(r"\(\s+", "(", s)
    s = re.sub(r"\s+\)", ")", s)
    s = s.strip()
    return s


def latex_to_flat(src):
    """Mimic the flattened rendered copy Gemini's fetch puts after $...$:
    scripts become plain characters, fractions appear denominator-first."""
    p = _FlatParser(_tokens(src))
    out = p.seq()
    if p.peek() is not None:
        raise MathError("trailing tokens in " + src)
    return out


class _FlatParser(_Parser):
    def atom(self):
        tok = self.peek()
        if tok[0] == "cmd" and tok[1] in ("frac", "dfrac", "tfrac"):
            self.take()
            a = self.group()
            b = self.group()
            return b + a
        return super().atom()

    def seq(self, stop=None):
        # Gemini's rendered copy writes a subscript before a superscript on the
        # same base (h^\mu_i renders as "h iμ"), so collect scripts per base.
        parts = []
        while self.peek() is not None and not (stop and self.peek()[0] == stop):
            tok = self.peek()
            if tok[0] == "script":
                subs, sups = [], []
                while self.peek() is not None and self.peek()[0] == "script":
                    kind = self.take()[1]
                    arg = self.group()
                    (subs if kind == "_" else sups).append(arg)
                parts.extend(subs)
                parts.extend(sups)
                continue
            parts.append(self.atom())
        return "".join(parts)


def flat_skeleton(s):
    s = s.replace(ZWSP, "").replace("−", "-")
    s = s.translate(str.maketrans("₀₁₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹", "01234567890123456789"))
    s = s.replace("⋅", "·")
    return re.sub(r"[\s_^{}\[\]|/]", "", s)


    return re.sub(r"[\s_^{}\[\]|/]", "", s)


def skeleton(s):
    """Comparison form: drop spaces, ZWSP and script punctuation."""
    s = s.replace(ZWSP, "").replace("−", "-")
    return re.sub(r"[\s_^(){}]", "", s)


def _is_currency(inner, after):
    return bool(re.match(r"\d", inner)) and "\\" not in inner and bool(re.match(r"\d", after))



def latex_to_unicode_safe(src, log=None, location=""):
    """Convert LaTeX to readable Unicode. If the LaTeX uses a command this
    converter does not know, keep a cleaned plain form and log it."""
    src = src.strip()
    try:
        return latex_to_unicode(src), True
    except (MathError, IndexError, RecursionError):
        plain = src
        plain = re.sub(r"\\(?:left|right)", "", plain)
        plain = re.sub(r"\\(?:text|mathrm|mathbf|mathit|mathcal|boldsymbol)\{([^{}]*)\}", r"\1", plain)
        for name, ch in list(GREEK.items()) + list(SYMBOLS.items()):
            plain = re.sub(r"\\" + name + r"(?![A-Za-z])", lambda m, ch=ch: ch, plain)
        plain = re.sub(r"\\(?:quad|qquad|,|;|:|!)", " ", plain)
        plain = plain.replace("{", "").replace("}", "")
        plain = re.sub(r"\s+", " ", plain).strip()
        if log is not None:
            log.add("math_complex", location, src[:200],
                    "kept as plain text with known symbols replaced; check by hand")
        return plain, False


def dedupe_gemini_math(text, log, location=""):
    """Replace Gemini's '$latex$ rendered-copy' with the Unicode form of latex.

    The rendered copy is dropped only after checking that it matches the LaTeX.
    Returns the cleaned text.
    """
    out = []
    i = 0
    while True:
        j = text.find("$", i)
        if j < 0:
            out.append(text[i:])
            break
        if text.startswith("$$", j):
            k = text.find("$$", j + 2)
            if k < 0:
                out.append(text[i:])
                break
            inner = text[j + 2:k]
            uni, _ = latex_to_unicode_safe(inner, log, location)
            out.append(text[i:j] + uni)
            log.add("math_display", location, inner[:200], "converted $$...$$ to Unicode: " + uni[:120])
            i = k + 2
            continue
        k = text.find("$", j + 1)
        if k < 0:
            out.append(text[i:])
            break
        inner = text[j + 1:k]
        after = text[k + 1:]
        if "\n" in inner or not inner.strip():
            out.append(text[i:j + 1])
            i = j + 1
            continue
        uni, ok = latex_to_unicode_safe(inner, log, location)
        try:
            target = flat_skeleton(latex_to_flat(inner))
        except (MathError, IndexError, RecursionError):
            target = flat_skeleton(inner)
        pos = k + 1
        got = ""
        end = None
        while pos < len(text) and len(got) < len(target):
            ch = text[pos]
            if ch in " \n" + ZWSP:
                pos += 1
                continue
            got += flat_skeleton(ch)
            pos += 1
        if got == target and target:
            while pos < len(text) and text[pos] == ZWSP:
                pos += 1
            end = pos
        elif target == "":
            end = k + 1
        if end is None and _is_currency(inner, after.lstrip()):
            out.append(text[i:j + 1])
            i = j + 1
            continue
        if end is None:
            log.add("math_converted", location, "$" + inner + "$",
                    "converted to Unicode '" + uni + "'; no rendered duplicate followed")
            end = k + 1
        else:
            dup = text[k + 1:end]
            log.add("math_doubled_cleaned", location, "$" + inner + "$" + dup.replace("\n", " ")[:80],
                    "kept one Unicode copy: " + uni)
        out.append(text[i:j])
        lead = ""
        if out and out[-1] and not out[-1][-1].isspace() and out[-1][-1] not in "([{\"'“‘—-":
            lead = " "
        trail = ""
        if end < len(text) and (text[end].isalnum() or "Ͱ" <= text[end] <= "Ͽ"):
            trail = " "
        out.append(lead + uni + trail)
        i = end
    return "".join(out)


LATEX_DELIM = re.compile(
    r"\$\$(.+?)\$\$"            # $$ ... $$
    r"|\\\[(.+?)\\\]"           # \[ ... \]
    r"|\\\((.+?)\\\)"           # \( ... \)
    r"|(?<![\\$\w])\$(?!\s)([^$\n]+?)(?<!\s)\$(?!\d)",  # $ ... $
    re.S)


def convert_latex_delimiters(text, log, location=""):
    """Convert \\(...\\), \\[...\\], $$...$$ and $...$ math to Unicode."""
    def repl(m):
        inner = next(g for g in m.groups() if g is not None)
        if m.group(4) is not None and "\\" not in inner and not re.search(r"[_^=<>+*/]", inner) \
                and len(inner.split()) > 3:
            return m.group(0)  # probably not math (e.g. prose between dollar signs)
        uni, _ = latex_to_unicode_safe(inner, log, location)
        log.add("math_latex_converted", location, m.group(0).replace("\n", " ")[:200],
                "converted to Unicode: " + uni[:120])
        return uni
    return LATEX_DELIM.sub(repl, text)


SUPD = dict(zip("0123456789-", "⁰¹²³⁴⁵⁶⁷⁸⁹⁻"))
SUBD = dict(zip("0123456789", "₀₁₂₃₄₅₆₇₈₉"))


def fix_flat_math(s):
    """Repair math that the fetch flattened into spaced plain text (tables)."""
    s = s.replace(ZWSP, "\u0001")  # ZWSP marks the end of a sub/superscript
    # scientific notation: "1 0− 27" / "1 0 20"  -> 10⁻²⁷ / 10²⁰
    s = re.sub(r"\b1 0(− ?| )(\d+)\b",
               lambda m: "10" + ("⁻" if "−" in m.group(1) else "")
               + "".join(SUPD[c] for c in m.group(2)), s)
    # unit exponents: "m 3", "s− 1", "yr− 1", "cm 3"
    s = re.sub(r"\b(m|s|yr|cm)(− ?)(\d)\b", lambda m: m.group(1) + SUPD["-"] + SUPD[m.group(3)], s)
    s = re.sub(r"\b(m|s|yr|cm) (\d)\b", lambda m: m.group(1) + SUPD[m.group(2)], s)
    # subscripts: "H 0<ZW>", "ρΛ<ZW>", "aΛ<ZW>", "z˙"
    s = re.sub(r"\bH 0\u0001", "H₀", s)
    s = s.replace("ρΛ\u0001", "ρ" + SUB.get("Λ", "_Λ"))
    s = s.replace("aΛ\u0001", "a_Λ")
    s = s.replace("z˙", "ż")
    # fraction "3 1<ZW>" meaning 1/3
    s = s.replace("3 1\u0001", "(1/3)")
    s = re.sub(r"\(1/3\)(?=\S)", "(1/3) ", s)
    # superscripts written as "c 2" right after a symbol, e.g. "Λ c 2 r"
    s = re.sub(r"\b([A-Za-zα-ωΑ-Ω]) (\d)\b(?!\d)", lambda m: m.group(1) + SUPD[m.group(2)], s)
    s = re.sub(r"(\d)– (\d)", r"\1–\2", s)
    s = s.replace("\u0001", "")
    s = s.replace("∇⋅", "∇·").replace("⋅", "·")
    s = s.replace("∇·", "∇ · ")
    s = re.sub(r"−\s+(?=\d)", "−", s)
    s = re.sub(r"(?<=[\wͰ-Ͽ₀-₟⁰-₞²³])\+(?=[\wͰ-Ͽ])", " + ", s)
    s = re.sub(r"\s*=\s*", " = ", s)
    s = re.sub(r"\s*∝\s*", " ∝ ", s)
    s = re.sub(r" {2,}", " ", s)
    return s




# ------------------------------------------------------ intermediate model ----

class ExceptionEntry:
    """One row of the '#'-header TSV exception log."""

    def __init__(self, kind, location, detail, action_taken):
        self.kind = kind
        self.location = location
        self.detail = detail
        self.action_taken = action_taken


class ExceptionLog:
    def __init__(self):
        self.entries = []

    def add(self, kind, location, detail, action_taken):
        self.entries.append(ExceptionEntry(kind, location, str(detail), action_taken))

    def count(self, kind):
        return sum(1 for e in self.entries if e.kind == kind)


class MetadataHeader:
    """Ordered '#'-prefixed key/value header lines (self-describing, no JSON)."""

    def __init__(self, pairs=None):
        self.pairs = list(pairs or [])

    def set(self, key, value):
        for n, (k, _) in enumerate(self.pairs):
            if k == key:
                self.pairs[n] = (key, value)
                return
        self.pairs.append((key, value))

    def get(self, key, default=""):
        for k, v in self.pairs:
            if k == key:
                return v
        return default

    def render(self):
        return "\n".join("#" + k + ": " + _one_line(v) for k, v in self.pairs)


class Block:
    """One block of a turn.

    kind: h2 | h3 | p | li | oli | quote | code | note
    html: inline HTML (<strong>, <em>, <a href>, <code>, <br>)
    level: list nesting depth (0 = top level)
    """

    def __init__(self, kind, html="", level=0, lang=""):
        self.kind = kind
        self.html = html
        self.level = level
        self.lang = lang


class Turn:
    def __init__(self, role, label, blocks=None):
        self.role = role          # user | ai | document
        self.label = label        # e.g. "Richard wrote:"
        self.blocks = list(blocks or [])


class Document:
    def __init__(self, source="", title=""):
        self.header = MetadataHeader([
            ("format", "XAE-INTERMEDIATE"),
            ("version", VERSION),
            ("source", source),
            ("title", title),
        ])
        self.turns = []
        self.log = ExceptionLog()


def _one_line(s):
    return str(s).replace("\r", "").replace("\n", "\\n").replace("\t", " ")


def esc(s):
    return html_mod.escape(s, quote=False)


def esc_attr(s):
    return html_mod.escape(s, quote=True)


# ------------------------------------------------------------ inline HTML ----

SAFE_SCHEMES = ("http://", "https://", "mailto:")


def safe_href(href):
    h = (href or "").strip()
    if h.startswith("#") or h.startswith("/"):
        return h
    if h.lower().startswith(SAFE_SCHEMES):
        return h
    return ""


INLINE_TAGS = {"strong": "strong", "b": "strong", "em": "em", "i": "em",
               "code": "code", "a": "a"}


def normalize_inline(fragment, log=None, location=""):
    """Keep only <strong>, <em>, <a href>, <code>, <br>; drop other tags but keep
    their text. Nested <b><strong> collapses to one <strong>."""
    out = []
    stack = []

    class P(HTMLParser):
        def handle_starttag(self, tag, attrs):
            a = dict(attrs)
            if tag == "br":
                out.append("<br>")
                return
            if tag in ("script", "style"):
                stack.append((tag, None))
                return
            mapped = INLINE_TAGS.get(tag)
            if mapped == "a":
                href = safe_href(a.get("href", ""))
                if href:
                    if any(t == "a" for t, _ in stack):
                        stack.append((tag, None))
                        return
                    out.append('<a href="' + esc_attr(href) + '">')
                    stack.append((tag, "a"))
                else:
                    if a.get("href") and log is not None:
                        log.add("link_dropped", location, a.get("href", "")[:200],
                                "unsafe or unsupported link target removed; link text kept")
                    stack.append((tag, None))
                return
            if mapped:
                if any(t == mapped for t, _ in stack):
                    stack.append((tag, None))  # duplicate nesting like <b><strong>
                    return
                out.append("<" + mapped + ">")
                stack.append((tag, mapped))
                return
            if tag in ("img",):
                alt = a.get("alt", "")
                if log is not None:
                    log.add("image_omitted", location, (a.get("src", "") + " " + alt).strip()[:200],
                            "inline image cannot travel on clipboard paste; upload it in X Article Editor by hand")
                out.append(esc("[Image" + (": " + alt if alt else "") + ". Not included; upload by hand.]"))
            stack.append((tag, None))

        def handle_startendtag(self, tag, attrs):
            if tag == "br":
                out.append("<br>")
            elif tag == "img":
                self.handle_starttag(tag, attrs)
                self.handle_endtag(tag)

        def handle_endtag(self, tag):
            for n in range(len(stack) - 1, -1, -1):
                if stack[n][0] == tag:
                    _, opened = stack.pop(n)
                    if opened:
                        out.append("</" + opened + ">")
                    del stack[n:]
                    return

        def handle_data(self, data):
            if any(t in ("script", "style") for t, _ in stack):
                return
            out.append(esc(data))

    p = P(convert_charrefs=True)
    p.feed(fragment)
    p.close()
    for _, opened in reversed(stack):
        if opened:
            out.append("</" + opened + ">")
    s = "".join(out)
    s = re.sub(r"<(strong|em|a|code)>\s*</\1>", "", s)
    return s


def inline_text(fragment):
    """Plain text of an inline HTML fragment."""
    s = re.sub(r"<br\s*/?>", "\n", fragment)
    s = re.sub(r"<[^>]+>", "", s)
    return html_mod.unescape(s)


# ---------------------------------------------------------- markdown inline ----

MD_LINK = re.compile(r"(!?)\[([^\]]*)\]\(([^)\s]+)(?:\s+\"[^\"]*\")?\)")
CODE_SPAN = re.compile(r"`([^`\n]+)`")


def markdown_inline_to_html(text, log=None, location=""):
    """Markdown inline -> inline HTML. Code spans are protected first."""
    saved = []

    def keep_code(m):
        saved.append(m.group(1))
        return "\x00%d\x00" % (len(saved) - 1)

    t = CODE_SPAN.sub(keep_code, text)
    t = esc(t)

    def link(m):
        bang, label, href = m.group(1), m.group(2), html_mod.unescape(m.group(3))
        if bang:
            if log is not None:
                log.add("image_omitted", location, (href + " " + label).strip()[:200],
                        "image cannot travel on clipboard paste; upload it in X Article Editor by hand")
            return esc("[Image" + (": " + label if label else "") + ". Not included; upload by hand.]")
        h = safe_href(href)
        if not h:
            return label
        return '<a href="' + esc_attr(h) + '">' + label + "</a>"

    t = MD_LINK.sub(link, t)
    t = re.sub(r"\*\*\*(?=\S)(.+?)(?<=\S)\*\*\*", r"<strong><em>\1</em></strong>", t)
    t = re.sub(r"\*\*(?=\S)(.+?)(?<=\S)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"__(?=\S)(.+?)(?<=\S)__", r"<strong>\1</strong>", t)
    t = re.sub(r"(?<![\w*])\*(?=[^\s*])(.+?)(?<=[^\s*])\*(?![\w*])", r"<em>\1</em>", t)
    # Underscore italics (_like this_) are deliberately NOT converted: in AI
    # conversations underscores are usually math subscripts (u_mu, h_(mu nu)).
    t = re.sub(r"~~(.+?)~~", r"\1", t)

    def restore(m):
        return "<code>" + esc(saved[int(m.group(1))]) + "</code>"

    t = re.sub(r"\x00(\d+)\x00", restore, t)
    return t


# ------------------------------------------------------------- tables ----

def split_md_row(row):
    row = row.strip()
    if row.startswith("|"):
        row = row[1:]
    if row.endswith("|") and not row.endswith("\\|"):
        row = row[:-1]
    cells = re.split(r"(?<!\\)\|", row)
    return [c.strip().replace("\\|", "|") for c in cells]


def is_md_separator(line):
    t = line.strip()
    return bool(t) and "|" in t and bool(re.fullmatch(r"\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?", t))


def table_to_list_blocks(rows, log, location, header=True):
    """rows: list of lists of inline HTML cells.
    Each data row becomes one bullet with every cell labelled in bold by its
    column header (the form used for Galaxy Expansion Limits)."""
    rows = [r for r in rows if any(inline_text(c).strip() for c in r)]
    if not rows:
        return []
    if header and len(rows) >= 2:
        heads = [inline_text(c).strip() for c in rows[0]]
        data = rows[1:]
    else:
        heads = []
        data = rows
    blocks = []
    for r in data:
        parts = []
        for n, c in enumerate(r):
            label = heads[n] if n < len(heads) and heads[n] else ""
            cell = c.strip()
            if not inline_text(cell).strip():
                continue
            if label:
                parts.append("<strong>" + esc(label) + ":</strong> " + cell)
            else:
                parts.append(cell)
        if parts:
            blocks.append(Block("li", "; ".join(parts), 0))
    log.add("table_converted", location,
            "%d rows x %d columns" % (len(rows), max(len(r) for r in rows)),
            "X Article Editor does not keep tables; written as %d labeled bullet(s)" % len(blocks))
    return blocks


# ------------------------------------------------------ markdown blocks ----

MD_HEADING = re.compile(r"^(#{1,6})\s+(.*?)\s*#*\s*$")
MD_UL = re.compile(r"^(\s*)[-*+•]\s+(.*)$")
MD_OL = re.compile(r"^(\s*)(\d+)[.)]\s+(.*)$")
MD_QUOTE = re.compile(r"^\s*>\s?(.*)$")
MD_FENCE = re.compile(r"^\s*(```|~~~)\s*([\w+-]*)\s*$")
MD_HR = re.compile(r"^\s*([-*_])(\s*\1){2,}\s*$")


def _indent_width(s):
    return len(s.replace("\t", "    "))


def parse_markdown_blocks(text, log, location_prefix=""):
    """Parse Markdown (or plain copied text) into Blocks."""
    lines = text.replace("\r\n", "\n").replace("\r", "\n").split("\n")
    blocks = []
    para = []
    n = 0
    total = len(lines)

    def loc():
        return (location_prefix + " line %d" % (n + 1)).strip()

    def flush_para():
        if para:
            joined = " ".join(x.strip() for x in para if x.strip())
            if joined:
                blocks.append(Block("p", markdown_inline_to_html(joined, log, loc())))
            para.clear()

    while n < total:
        line = lines[n]
        t = line.strip()
        m = MD_FENCE.match(line)
        if m:
            flush_para()
            fence, lang = m.group(1), m.group(2)
            code = []
            n += 1
            while n < total and not lines[n].strip().startswith(fence):
                code.append(lines[n])
                n += 1
            n += 1
            blocks.append(Block("code", esc("\n".join(code)), 0, lang))
            log.add("code_block", loc(), (lang or "plain") + ", %d line(s)" % len(code),
                    "written as a <blockquote><pre> block; XAE paste support for code blocks is not yet verified")
            continue
        sep = n + 1
        while sep < total and not lines[sep].strip():
            sep += 1
        if t.startswith("|") and sep < total and is_md_separator(lines[sep]):
            flush_para()
            rows = [split_md_row(line)]
            n = sep + 1
            while n < total:
                if lines[n].strip().startswith("|"):
                    rows.append(split_md_row(lines[n]))
                    n += 1
                    continue
                if not lines[n].strip():
                    k = n
                    while k < total and not lines[k].strip():
                        k += 1
                    if k < total and lines[k].strip().startswith("|") and not is_md_separator(lines[k]):
                        n = k
                        continue
                break
            while n < total and lines[n].strip().startswith("|"):
                rows.append(split_md_row(lines[n]))
                n += 1
            html_rows = [[markdown_inline_to_html(c, log, loc()) for c in r] for r in rows]
            blocks.extend(table_to_list_blocks(html_rows, log, loc(), header=True))
            continue
        if not t:
            flush_para()
            n += 1
            continue
        m = MD_HEADING.match(t)
        if m:
            flush_para()
            level = len(m.group(1))
            kind = "h2" if level <= 2 else "h3"
            if level >= 4:
                log.add("heading_level_reduced", loc(), t[:120],
                        "heading level %d written as <h3> (XAE body supports two heading levels)" % level)
            blocks.append(Block(kind, markdown_inline_to_html(m.group(2), log, loc())))
            n += 1
            continue
        if MD_HR.match(line):
            flush_para()
            log.add("horizontal_rule_removed", loc(), t, "horizontal rule dropped")
            n += 1
            continue
        m = MD_QUOTE.match(line)
        if m:
            flush_para()
            q = [m.group(1)]
            n += 1
            while n < total and MD_QUOTE.match(lines[n]):
                q.append(MD_QUOTE.match(lines[n]).group(1))
                n += 1
            inner = parse_markdown_blocks("\n".join(q), log, location_prefix)
            for b in inner:
                if b.kind in ("li", "oli"):
                    blocks.append(b)
                else:
                    blocks.append(Block("quote", b.html))
            continue
        mu = MD_UL.match(line)
        mo = MD_OL.match(line)
        if mu or mo:
            flush_para()
            m = mu or mo
            ind = _indent_width(m.group(1))
            if ind == 0:
                level = 0
            elif ind < 4:
                level = 1
            else:
                level = ind // 4
            content = m.group(2) if mu else m.group(3)
            content = re.sub(r"^\[( |x|X)\]\s*", lambda mm: "☑ " if mm.group(1).lower() == "x" else "☐ ", content)
            kind = "li" if mu else "oli"
            if level > 0 and not mu:
                content = m.group(2) + ". " + content
            blocks.append(Block(kind, markdown_inline_to_html(content, log, loc()), level))
            n += 1
            continue
        if not para and blocks and blocks[-1].kind in ("li", "oli") and line.startswith(("  ", "\t")):
            blocks[-1].html += " " + markdown_inline_to_html(t, log, loc())
            n += 1
            continue
        para.append(line)
        n += 1
    flush_para()
    return blocks


# --------------------------------------------------------- HTML blocks ----

BLOCK_TAGS = {"p", "div", "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li",
              "blockquote", "pre", "table", "thead", "tbody", "tfoot", "tr",
              "td", "th", "hr", "section", "article", "main", "figure",
              "figcaption", "dl", "dt", "dd", "header", "footer", "nav", "aside"}
SKIP_TAGS = {"script", "style", "noscript", "svg", "button", "textarea",
             "select", "template", "iframe", "canvas", "head", "form", "input"}
VOID_TAGS = {"br", "img", "hr", "meta", "link", "input", "source", "wbr", "area", "col"}


class HtmlNode:
    __slots__ = ("tag", "attrs", "children", "parent")

    def __init__(self, tag, attrs=None, parent=None):
        self.tag = tag
        self.attrs = dict(attrs or {})
        self.children = []
        self.parent = parent


class _TreeBuilder(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = HtmlNode("#root")
        self.cur = self.root

    def handle_starttag(self, tag, attrs):
        node = HtmlNode(tag, attrs, self.cur)
        self.cur.children.append(node)
        if tag not in VOID_TAGS:
            self.cur = node

    def handle_startendtag(self, tag, attrs):
        self.cur.children.append(HtmlNode(tag, attrs, self.cur))

    def handle_endtag(self, tag):
        node = self.cur
        while node is not self.root and node.tag != tag:
            node = node.parent
        if node is not self.root:
            self.cur = node.parent

    def handle_data(self, data):
        self.cur.children.append(data)


def parse_html_tree(src):
    tb = _TreeBuilder()
    tb.feed(src)
    tb.close()
    return tb.root


def node_text(node):
    if isinstance(node, str):
        return node
    return "".join(node_text(c) for c in node.children)


def _classes(node):
    return set((node.attrs.get("class") or "").split())


def _is_math_container(node):
    cls = _classes(node)
    return (node.tag in ("math",) or "katex" in cls or "MathJax" in cls
            or node.tag.startswith("mjx-") or "katex-display" in cls)


def _math_source(node):
    """Find the LaTeX source inside a KaTeX/MathJax element, if present."""
    if isinstance(node, str):
        return None
    if node.tag == "annotation" and "tex" in (node.attrs.get("encoding") or ""):
        return node_text(node)
    for c in node.children:
        r = _math_source(c)
        if r is not None:
            return r
    return None


def _math_visible_text(node):
    """Visible text of a math element, skipping MathML duplicates."""
    if isinstance(node, str):
        return node
    if node.tag in ("math", "annotation") or node.tag.startswith("mjx-assistive"):
        return ""
    return "".join(_math_visible_text(c) for c in node.children)


def inline_html_of(node, log, location):
    """Serialize the inline content of a node to safe inline HTML."""
    parts = []

    def walk(n, ctx):
        if isinstance(n, str):
            parts.append(esc(n))
            return
        tag = n.tag
        if tag in SKIP_TAGS:
            return
        if _is_math_container(n) and tag not in ("annotation",):
            src = _math_source(n)
            if src is not None:
                uni, _ = latex_to_unicode_safe(src, log, location)
                log.add("math_doubled_cleaned", location, src.strip()[:200],
                        "HTML math (visual + MathML copy) replaced by one Unicode copy: " + uni[:120])
                parts.append(esc(uni))
            else:
                vis = _math_visible_text(n).strip()
                log.add("math_doubled_cleaned", location, vis[:200],
                        "HTML math without LaTeX source; kept visible text once")
                parts.append(esc(vis))
            return
        if tag == "br":
            parts.append("<br>")
            return
        if tag == "img":
            alt = n.attrs.get("alt", "")
            log.add("image_omitted", location, (n.attrs.get("src", "") + " " + alt).strip()[:200],
                    "inline image cannot travel on clipboard paste; upload it in X Article Editor by hand")
            parts.append(esc("[Image" + (": " + alt if alt else "") + ". Not included; upload by hand.]"))
            return
        if tag == "sup":
            txt = node_text(n)
            if txt.strip() == "?":
                log.add("citation_marker_removed", location, "<sup>?</sup>", "broken citation marker removed")
                return
            mapped = "".join(SUP.get(c, c) for c in txt)
            parts.append(esc(mapped))
            return
        if tag == "sub":
            txt = node_text(n)
            parts.append(esc("".join(SUB.get(c, c) for c in txt)))
            return
        mapped = INLINE_TAGS.get(tag)
        if mapped == "a":
            href = safe_href(n.attrs.get("href", ""))
            if href and "a" not in ctx:
                parts.append('<a href="' + esc_attr(href) + '">')
                for c in n.children:
                    walk(c, ctx | {"a"})
                parts.append("</a>")
            else:
                if n.attrs.get("href") and not href:
                    log.add("link_dropped", location, n.attrs.get("href", "")[:200],
                            "unsafe or unsupported link target removed; link text kept")
                for c in n.children:
                    walk(c, ctx)
            return
        if mapped and mapped not in ctx:
            parts.append("<" + mapped + ">")
            for c in n.children:
                walk(c, ctx | {mapped})
            parts.append("</" + mapped + ">")
            return
        for c in n.children:
            walk(c, ctx)

    walk(node, frozenset())
    s = "".join(parts)
    s = re.sub(r"[ \t\r\n\f]+", " ", s)
    s = re.sub(r"<(strong|em|a|code)>\s*</\1>", "", s)
    return s.strip()


def _has_block_child(node):
    for c in node.children:
        if not isinstance(c, str) and (c.tag in BLOCK_TAGS or _has_block_child(c)):
            return True
    return False


class HtmlBlockWalker:
    def __init__(self, log, location_prefix="", skip_predicate=None):
        self.log = log
        self.prefix = location_prefix
        self.blocks = []
        self.skip_predicate = skip_predicate
        self.counter = 0

    def loc(self):
        return (self.prefix + " element %d" % self.counter).strip()

    def run(self, root):
        self.children(root, 0)
        return self.blocks

    def children(self, node, list_level, quote=False):
        inline = []

        def flush():
            if inline:
                frag = "".join(inline)
                frag = re.sub(r"[ \t\r\n\f]+", " ", frag).strip()
                if inline_text(frag).strip() or "<img" in frag:
                    self.blocks.append(Block("quote" if quote else "p", frag))
                inline.clear()

        for c in node.children:
            if isinstance(c, str):
                inline.append(esc(c))
                continue
            if c.tag in SKIP_TAGS:
                continue
            if self.skip_predicate and self.skip_predicate(c):
                self.log.add("chrome_removed", self.loc(),
                             c.tag + ("." + ".".join(sorted(_classes(c))) if _classes(c) else "")
                             + ": " + node_text(c).strip()[:80],
                             "page navigation / interface element removed")
                continue
            is_block = c.tag in BLOCK_TAGS or (c.tag in ("span",) and _has_block_child(c))
            if not is_block:
                inline.append(inline_html_of_single(c, self.log, self.loc()))
                continue
            flush()
            self.block(c, list_level, quote)
        flush()

    def block(self, c, list_level, quote):
        self.counter += 1
        tag = c.tag
        location = self.loc()
        if tag in ("h1", "h2", "h3", "h4", "h5", "h6"):
            level = int(tag[1])
            kind = "h2" if level <= 2 else "h3"
            if level >= 4:
                self.log.add("heading_level_reduced", location, node_text(c).strip()[:120],
                             "<%s> written as <h3>" % tag)
            self.blocks.append(Block(kind, inline_html_of(c, self.log, location)))
            return
        if tag in ("ul", "ol"):
            self.list(c, list_level, tag == "ol")
            return
        if tag == "table":
            self.table(c, location)
            return
        if tag == "pre":
            code = node_text(c).strip("\n")
            self.blocks.append(Block("code", esc(code)))
            self.log.add("code_block", location, "%d line(s)" % (code.count("\n") + 1),
                         "written as a <blockquote><pre> block; XAE paste support for code blocks is not yet verified")
            return
        if tag == "blockquote":
            start = len(self.blocks)
            self.children(c, list_level, True)
            if len(self.blocks) == start:
                pass
            return
        if tag == "hr":
            self.log.add("horizontal_rule_removed", location, "<hr>", "horizontal rule dropped")
            return
        if tag in ("figure",):
            imgs = _find_all(c, "img")
            cap = " ".join(node_text(f).strip() for f in _find_all(c, "figcaption")).strip()
            if imgs:
                self.log.add("image_omitted", location, cap[:200] or imgs[0].attrs.get("src", "")[:200],
                             "image cannot travel on clipboard paste; note left in text, upload it in X Article Editor by hand")
                self.blocks.append(Block("note", esc("[Image" + (": " + cap if cap else "") + ". Not included; upload by hand.]")))
            else:
                self.children(c, list_level, quote)
            return
        if tag in ("p", "figcaption", "dt", "dd"):
            if _has_block_child(c):
                self.children(c, list_level, quote)
                return
            frag = inline_html_of(c, self.log, location)
            if inline_text(frag).strip():
                kind = "quote" if quote else ("li" if tag == "dd" else "p")
                self.blocks.append(Block(kind, frag))
            return
        if tag == "li":
            self.list_item(c, list_level, False)
            return
        # containers: div, section, article, main, header, ...
        self.children(c, list_level, quote)

    def list(self, node, level, ordered):
        num = 0
        try:
            num = int(node.attrs.get("start", "1")) - 1
        except ValueError:
            num = 0
        for c in node.children:
            if isinstance(c, str) or c.tag != "li":
                if not isinstance(c, str) and c.tag in ("ul", "ol"):
                    self.list(c, level + 1, c.tag == "ol")
                continue
            num += 1
            self.list_item(c, level, ordered, num)

    def list_item(self, li, level, ordered, num=0):
        self.counter += 1
        location = self.loc()
        inline = []
        nested = []
        sub_blocks = []
        for c in li.children:
            if isinstance(c, str):
                inline.append(esc(c))
            elif c.tag in ("ul", "ol"):
                nested.append(c)
            elif c.tag in BLOCK_TAGS and c.tag not in ("p",):
                sub_blocks.append(c)
            elif c.tag == "p":
                if inline and inline_text("".join(inline)).strip():
                    inline.append(" ")
                inline.append(inline_html_of(c, self.log, location) if not _has_block_child(c) else esc(node_text(c)))
            elif c.tag in SKIP_TAGS:
                continue
            else:
                inline.append(inline_html_of_single(c, self.log, location))
        frag = re.sub(r"[ \t\r\n\f]+", " ", "".join(inline)).strip()
        if ordered and level > 0:
            frag = str(num) + ". " + frag
        if inline_text(frag).strip():
            self.blocks.append(Block("oli" if ordered and level == 0 else "li", frag, level))
        for sb in sub_blocks:
            self.block(sb, level, False)
        for nl in nested:
            self.list(nl, level + 1, nl.tag == "ol")

    def table(self, node, location):
        rows = []
        header_rows = 0
        for tr in _find_all(node, "tr"):
            cells = []
            is_head = True
            for cell in tr.children:
                if isinstance(cell, str) or cell.tag not in ("td", "th"):
                    continue
                if cell.tag == "td":
                    is_head = False
                cells.append(inline_html_of(cell, self.log, location))
            if cells:
                if is_head and not rows:
                    header_rows += 1
                rows.append(cells)
        self.blocks.extend(table_to_list_blocks(rows, self.log, location, header=True))


def _find_all(node, tag):
    out = []
    for c in node.children:
        if isinstance(c, str):
            continue
        if c.tag == tag:
            out.append(c)
        out.extend(_find_all(c, tag))
    return out


def inline_html_of_single(node, log, location):
    """Inline HTML for one inline node (wrapper keeps the node itself)."""
    holder = HtmlNode("#holder")
    holder.children.append(node)
    return inline_html_of(holder, log, location)


def parse_html_blocks(src, log, location_prefix="", skip_predicate=None):
    root = parse_html_tree(src)
    body = _find_all(root, "body")
    start = body[0] if body else root
    return HtmlBlockWalker(log, location_prefix, skip_predicate).run(start)


def looks_like_html(src):
    return bool(re.search(r"<(html|body|div|p|article|main|span|h[1-6]|ul|ol|table|section)\b[^>]*>", src, re.I))


# ------------------------------------------------------- normalization ----

def flatten_nested_lists(blocks, log, location_prefix=""):
    """XAE paste handling of nested sub-lists is not reliable, so nested items
    become top-level items marked with a leading en dash per depth."""
    out = []
    for b in blocks:
        if b.kind in ("li", "oli") and b.level > 0:
            log.add("nested_list_flattened", (location_prefix + " " + inline_text(b.html)[:60]).strip(),
                    "list depth %d" % (b.level + 1),
                    "written as a top-level item starting with " + "'– ' × %d" % b.level)
            b = Block("li", "– " * b.level + b.html, 0)
        out.append(b)
    return out


def tidy_inline(s):
    s = s.replace(ZWSP, "").replace(LRM, "").replace("\ufeff", "")
    s = re.sub(r"<(strong|em)>\s*</\1>", "", s)
    s = re.sub(r" {2,}", " ", s)
    s = re.sub(r" +([,.;:)])", r"\1", s) if False else s
    return s.strip()


# ------------------------------------------------------------ writers ----

def render_xae_html(doc, include_labels=True):
    """Clean XAE-ready rich HTML fragment."""
    out = []
    title = doc.header.get("title")
    if title:
        out.append("<h2>" + esc(title) + "</h2>")
    for turn in doc.turns:
        if include_labels and turn.label:
            out.append("<p><strong>" + esc(turn.label) + "</strong></p>")
        items = []  # pending list items: (kind, html)

        def flush_list():
            if items:
                tag = "ol" if items[0][0] == "oli" else "ul"
                out.append("<" + tag + ">" + "".join("<li>" + h + "</li>" for _, h in items) + "</" + tag + ">")
                items.clear()

        for b in turn.blocks:
            h = tidy_inline(b.html)
            if not inline_text(h).strip() and b.kind != "code":
                continue
            if b.kind in ("li", "oli"):
                if items and ((items[0][0] == "oli") != (b.kind == "oli")):
                    flush_list()
                items.append((b.kind, h))
                continue
            flush_list()
            if b.kind in ("h2", "h3"):
                out.append("<" + b.kind + ">" + h + "</" + b.kind + ">")
            elif b.kind == "quote":
                out.append("<blockquote>" + h + "</blockquote>")
            elif b.kind == "code":
                out.append("<blockquote><pre>" + b.html + "</pre></blockquote>")
            elif b.kind == "note":
                out.append("<p><em>" + h + "</em></p>")
            else:
                out.append("<p>" + h + "</p>")
        flush_list()
    return "\n".join(out) + "\n"


def html_to_plain(fragment):
    s = fragment
    s = re.sub(r"</(p|h2|h3|blockquote|ul|ol|pre)>", "\n\n", s)
    s = re.sub(r"</li>", "\n", s)
    s = re.sub(r"<br\s*/?>", "\n", s)
    s = re.sub(r"<[^>]+>", "", s)
    s = html_mod.unescape(s)
    s = re.sub(r"\n{3,}", "\n\n", s)
    return s.strip() + "\n"


def tsv_cell(s):
    return str(s).replace("\r", "").replace("\t", " ").replace("\n", "\\n")


def render_exception_log(doc, input_name="", tool=""):
    lines = ["#format: XAE-EXCEPTION-LOG",
             "#version: " + VERSION,
             "#tool: " + (tool or "xae_core.py"),
             "#source: " + doc.header.get("source"),
             "#input: " + input_name,
             "#columns: kind\tlocation\tdetail\taction_taken",
             "#entries: %d" % len(doc.log.entries),
             "kind\tlocation\tdetail\taction_taken"]
    for e in doc.log.entries:
        lines.append("\t".join(tsv_cell(x) for x in (e.kind, e.location, e.detail, e.action_taken)))
    return "\n".join(lines) + "\n"


def inline_to_marked(fragment):
    """Inline HTML -> line-tagged text with Markdown-style marks for the
    universal intermediate preview."""
    s = fragment
    s = re.sub(r"<br\s*/?>", " ", s)
    s = re.sub(r'<a href="([^"]*)">(.*?)</a>', lambda m: "[" + m.group(2) + "](" + html_mod.unescape(m.group(1)) + ")", s, flags=re.S)
    s = s.replace("<strong>", "**").replace("</strong>", "**")
    s = s.replace("<em>", "*").replace("</em>", "*")
    s = s.replace("<code>", "`").replace("</code>", "`")
    s = re.sub(r"<[^>]+>", "", s)
    s = html_mod.unescape(s)
    return _one_line(s).strip()


def render_intermediate(doc, input_name="", tool=""):
    """'#'-header + line-tagged blocks. No JSON."""
    lines = [doc.header.render()]
    lines.append("#tool: " + (tool or "xae_core.py"))
    lines.append("#input: " + input_name)
    lines.append("#tags: TURN <n> <role> <label> | H2 | H3 | P | LI <depth> | OL <n> | QUOTE | CODE | NOTE | LINK <url> <text>")
    lines.append("#inline: **bold**  *italic*  `code`  [text](url)")
    lines.append("#turns: %d" % len(doc.turns))
    for n, turn in enumerate(doc.turns, 1):
        lines.append("TURN\t%d\t%s\t%s" % (n, turn.role, _one_line(turn.label)))
        ol = 0
        for b in turn.blocks:
            txt = inline_to_marked(b.html)
            if b.kind != "oli":
                ol = 0
            if b.kind == "h2":
                lines.append("H2\t" + txt)
            elif b.kind == "h3":
                lines.append("H3\t" + txt)
            elif b.kind == "li":
                lines.append("LI\t%d\t%s" % (b.level, txt))
            elif b.kind == "oli":
                ol += 1
                lines.append("OL\t%d\t%s" % (ol, txt))
            elif b.kind == "quote":
                lines.append("QUOTE\t" + txt)
            elif b.kind == "code":
                lines.append("CODE\t" + _one_line(inline_text(b.html)))
            elif b.kind == "note":
                lines.append("NOTE\t" + txt)
            else:
                lines.append("P\t" + txt)
            for m in re.finditer(r'<a href="([^"]*)">(.*?)</a>', b.html, flags=re.S):
                lines.append("LINK\t" + html_mod.unescape(m.group(1)) + "\t" + _one_line(inline_text(m.group(2))))
    lines.append("END")
    return "\n".join(lines) + "\n"


PREVIEW_CSS = """
body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:900px;margin:24px auto;padding:0 16px;line-height:1.55;color:#111}
button{font-size:16px;padding:10px 16px;cursor:pointer}
.bar{position:sticky;top:0;background:#fff;padding:10px 0;border-bottom:1px solid #ccc}
#xae-status{margin-left:12px}
pre{white-space:pre-wrap;background:#f5f5f5;padding:8px}
textarea{width:100%;box-sizing:border-box;font-family:ui-monospace,monospace;font-size:13px}
"""

COPY_JS = """
(function(){
  var btn=document.getElementById('xae-copy');
  var src=document.getElementById('xae-content');
  var st=document.getElementById('xae-status');
  function fallback(html,text){
    var d=document.createElement('div');d.innerHTML=html;d.style.position='fixed';d.style.left='-9999px';
    document.body.appendChild(d);
    var r=document.createRange();r.selectNodeContents(d);var s=window.getSelection();s.removeAllRanges();s.addRange(r);
    var ok=false;try{ok=document.execCommand('copy');}catch(e){}
    s.removeAllRanges();document.body.removeChild(d);
    if(!ok){var ta=document.getElementById('xae-html-source');if(ta){ta.style.display='block';ta.focus();ta.select();}}
    return ok;
  }
  btn.addEventListener('click',function(){
    var html=src.innerHTML;var text=src.innerText;
    if(navigator.clipboard&&window.ClipboardItem&&navigator.clipboard.write){
      var item=new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([text],{type:'text/plain'})});
      navigator.clipboard.write([item]).then(function(){st.textContent='Copied rich HTML. Now paste into X Article Editor.';},
        function(){st.textContent=fallback(html,text)?'Copied (fallback). Now paste into X Article Editor.':'Copy failed; use the HTML source box.';});
    }else{
      st.textContent=fallback(html,text)?'Copied (fallback). Now paste into X Article Editor.':'Copy failed; use the HTML source box.';
    }
  });
})();
"""


def render_preview_page(doc, fragment, exceptions_text="", intermediate_text=""):
    title = doc.header.get("title") or "X Article Editor preview"
    parts = ["<!DOCTYPE html>", '<html lang="en"><head><meta charset="utf-8">',
             '<meta name="viewport" content="width=device-width, initial-scale=1">',
             "<title>" + esc(title) + "</title>",
             "<style>" + PREVIEW_CSS + "</style></head><body>",
             '<div class="bar"><button id="xae-copy" type="button">Copy Rich HTML for X Article Editor</button>'
             '<span id="xae-status"></span></div>',
             '<article id="xae-content">', fragment.rstrip("\n"), "</article>",
             "<h3>HTML source (for pasting as code if needed)</h3>",
             '<textarea id="xae-html-source" rows="10" readonly>' + esc(fragment) + "</textarea>"]
    if exceptions_text:
        parts += ["<h3>Exception log (#-header TSV)</h3>",
                  '<textarea rows="10" readonly>' + esc(exceptions_text) + "</textarea>"]
    if intermediate_text:
        parts += ["<h3>Universal intermediate (#-header, line-tagged)</h3>",
                  '<textarea rows="10" readonly>' + esc(intermediate_text) + "</textarea>"]
    parts += ["<script>" + COPY_JS + "</" + "script>", "</body></html>", ""]
    return "\n".join(parts)


# --------------------------------------------------------- common CLI ----

def read_input(path):
    import sys
    if not path or path == "-":
        data = sys.stdin.buffer.read()
    else:
        with open(path, "rb") as f:
            data = f.read()
    for enc in ("utf-8-sig", "utf-16"):
        try:
            return data.decode(enc)
        except UnicodeError:
            continue
    return data.decode("utf-8", errors="replace")


def finish(doc, args, tool, input_name):
    """Normalize, write outputs, print a plain-text summary. Returns exit code."""
    import os
    import sys
    for turn in doc.turns:
        turn.blocks = flatten_nested_lists(turn.blocks, doc.log,
                                           "turn " + str(doc.turns.index(turn) + 1))
    fragment = render_xae_html(doc, include_labels=not args.no_labels)
    exceptions = render_exception_log(doc, input_name, tool)
    intermediate = render_intermediate(doc, input_name, tool)
    base = args.out or "xae-output"
    outdir = os.path.dirname(base)
    if outdir:
        os.makedirs(outdir, exist_ok=True)
    files = {
        base + ".xae.html": fragment,
        base + ".preview.html": render_preview_page(doc, fragment, exceptions, intermediate),
        base + ".exceptions.tsv": exceptions,
        base + ".intermediate.txt": intermediate,
        base + ".txt": html_to_plain(fragment),
    }
    for path, text in files.items():
        with open(path, "w", encoding="utf-8", newline="\n") as f:
            f.write(text)
    kinds = {}
    for b in (b for t in doc.turns for b in t.blocks):
        kinds[b.kind] = kinds.get(b.kind, 0) + 1
    exc = {}
    for e in doc.log.entries:
        exc[e.kind] = exc.get(e.kind, 0) + 1
    print(tool + ": input " + input_name)
    print("turns: %d" % len(doc.turns))
    print("blocks: " + ", ".join("%s=%d" % kv for kv in sorted(kinds.items())))
    print("exceptions: %d%s" % (len(doc.log.entries),
          (" (" + ", ".join("%s=%d" % kv for kv in sorted(exc.items())) + ")") if exc else ""))
    for path in files:
        print("wrote: " + path)
    return 0


def add_common_args(ap):
    ap.add_argument("source", nargs="?", default="-", help="input file (saved .html/.txt/.md); default stdin")
    ap.add_argument("--out", "-o", default="", help="output base path (default ./xae-output)")
    ap.add_argument("--title", default="", help="optional title written as the first <h2>")
    ap.add_argument("--user-label", default="", help="label for Richard's turns (default 'Richard wrote:')")
    ap.add_argument("--ai-label", default="", help="label for the AI's turns")
    ap.add_argument("--no-labels", action="store_true", help="do not write speaker label paragraphs")
    ap.add_argument("--url", default="", help="optional source URL recorded in the intermediate header")
