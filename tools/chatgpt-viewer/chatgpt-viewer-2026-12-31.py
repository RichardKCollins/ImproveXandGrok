#!/usr/bin/env python3
"""ChatGPT (OpenAI) conversations saved on this computer: offline viewer.

Version 0.1.3, December 31, 2026. SPDX-License-Identifier: MIT.
Usage:
    python3 chatgpt-viewer-2026-12-31.py ARCHIVE_FOLDER_OR_CONVERSATION_JSON

Builds or reuses a separate, dated SQLite index and serves it only to this computer.
The original conversation files are never changed.
"""
import argparse
import csv
import datetime
import hashlib
import html
import json
import mimetypes
import os
import re
import secrets
import sqlite3
import sys
import traceback
import unicodedata
import zlib
from collections import defaultdict
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlencode, urlparse
from zoneinfo import ZoneInfo

POINTER = re.compile(r"^(?:sediment|file-service)://(.+)$")
SANDBOX = re.compile(r"sandbox:(/mnt/data/[^\s)\]\"'<>\\]+)")


def read_tsv(path):
    rows = []
    header = None
    with open(path, encoding="utf-8") as f:
        for line in f:
            line = line.rstrip("\n").rstrip("\r")
            if not line or line.startswith("#"):
                continue
            cells = [unescape(c) for c in next(csv.reader([line], delimiter="\t", quoting=csv.QUOTE_NONE))]
            if header is None:
                header = cells
                continue
            rows.append(dict(zip(header, cells)))
    return header or [], rows


def unescape(s):
    out = []
    i = 0
    while i < len(s):
        if s[i] == "\\" and i + 1 < len(s):
            n = s[i + 1]
            out.append({"t": "\t", "n": "\n", "r": "\r", "\\": "\\"}.get(n, "\\" + n))
            i += 2
        else:
            out.append(s[i])
            i += 1
    return "".join(out)


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def file_id_from_pointer(p):
    if isinstance(p, str):
        m = POINTER.match(p)
        if m:
            return re.split(r"[?#]", m.group(1))[0]
    return None


def extract_files(conv):
    """Same rules as the extension: attachments, file content references,
    asset pointers, and sandbox links in assistant turns that have no file id."""
    files = {}
    sandbox = {}

    def add(fid, info, source):
        f = files.setdefault(fid, {"name": "", "sources": set()})
        if not f["name"] and isinstance(info, dict) and info.get("name"):
            f["name"] = info["name"]
        f["sources"].add(source)

    def walk(o, mid, role, path):
        if isinstance(o, list):
            for v in o:
                walk(v, mid, role, path)
            return
        if not isinstance(o, dict):
            return
        fid = file_id_from_pointer(o.get("asset_pointer"))
        if fid:
            add(fid, o, "asset_pointer")
        ap = o.get("audio_asset_pointer")
        fid = file_id_from_pointer(ap)
        if fid:
            add(fid, o, "audio_asset_pointer")
        if isinstance(ap, dict):
            fid = file_id_from_pointer(ap.get("asset_pointer"))
            if fid:
                add(fid, ap, "audio_asset_pointer")
        for k, v in o.items():
            if isinstance(v, str):
                if role == "assistant" and "validationWarnings" not in path and "sandbox:/mnt/data/" in v:
                    for m in SANDBOX.finditer(v):
                        p = m.group(1)
                        try:
                            from urllib.parse import unquote
                            p = unquote(p)
                        except Exception:
                            pass
                        sandbox.setdefault("sandbox:%s:%s" % (mid, p), p.split("/")[-1])
            elif isinstance(v, (dict, list)):
                walk(v, mid, role, path + "." + k)

    for node_id, node in (conv.get("mapping") or {}).items():
        msg = (node or {}).get("message")
        if not msg:
            continue
        mid = msg.get("id") or node_id
        role = (msg.get("author") or {}).get("role")
        md = msg.get("metadata") or {}
        for a in md.get("attachments") or []:
            if isinstance(a, dict) and a.get("id"):
                add(a["id"], a, "attachment")
        for cr in md.get("content_references") or []:
            if isinstance(cr, dict) and cr.get("type") == "file" and isinstance(cr.get("id"), str) and re.match(r"^file[-_]", cr["id"]):
                add(cr["id"], cr, "content_reference_file")
        walk(msg.get("content"), mid, role, "content")
        md2 = {k: v for k, v in md.items() if k not in ("attachments", "content_references")}
        walk(md2, mid, role, "metadata")
    names = {f["name"] for f in files.values() if f["name"]}
    sb = {k: n for k, n in sandbox.items() if n not in names}
    return files, sb



def clean(s):
    if s is None:
        return ""
    if not isinstance(s, str):
        s = json.dumps(s, ensure_ascii=False)
    return s.encode("utf-8", "replace").decode("utf-8")


def dump(o):
    return json.dumps(o, ensure_ascii=False)


def E(o):
    return html.escape(clean(o), quote=True)


def sanitize(name, max_bytes=150):
    s = unicodedata.normalize("NFC", clean(name))
    s = re.sub(r"[\x00-\x1f\x7f-\x9f\u200e\u200f\u202a-\u202e\u2066-\u2069]", "", s)
    s = re.sub(r'[\/\\:*?"<>|]', "_", s)
    s = re.sub(r"\s+", " ", s).strip()
    s = re.sub(r"^[.\s]+", "", s)
    s = re.sub(r"[.\s]+$", "", s)
    if re.match(r"^(con|prn|aux|nul|com[1-9]|lpt[1-9])$", s, re.I):
        s = "_" + s
    if len(s.encode()) > max_bytes:
        m = re.search(r"\.[A-Za-z0-9]{1,8}$", s)
        ext = m.group(0) if m else ""
        base = s[:-len(ext)] if ext else s
        budget = max_bytes - len(ext.encode())
        out = ""
        for ch in base:
            if len((out + ch).encode()) > budget:
                break
            out += ch
        s = re.sub(r"[.\s]+$", "", out) + ext
    return s or "unnamed"


def as_datetime(v):
    try:
        if v is None or v == "":
            return None
        if isinstance(v, (int, float)) or re.match(r"^\d+(\.\d+)?$", str(v)):
            return datetime.datetime.fromtimestamp(float(v), datetime.timezone.utc)
        d = datetime.datetime.fromisoformat(str(v).replace("Z", "+00:00"))
        if d.tzinfo is None:
            d = d.replace(tzinfo=datetime.timezone.utc)
        return d
    except (ValueError, OverflowError, OSError):
        return None


def local_tz():
    name = os.environ.get("TZ")
    if name:
        try:
            return ZoneInfo(name.lstrip(":"))
        except Exception:
            pass
    try:
        target = os.path.realpath("/etc/localtime")
        if "zoneinfo/" in target:
            return ZoneInfo(target.split("zoneinfo/", 1)[1])
    except Exception:
        pass
    return datetime.datetime.now().astimezone().tzinfo


TZ = local_tz()


def fmt_time(v):
    d = as_datetime(v)
    if not d:
        return ""
    return d.astimezone(TZ).strftime("%Y-%m-%d %H:%M:%S %Z")


def epoch(v):
    d = as_datetime(v)
    return d.timestamp() if d else 0


def message_text(m):
    ct = m.get("content") or {}
    if not isinstance(ct, dict):
        return clean(ct)
    kind = ct.get("content_type") or ""
    out = []
    if "parts" in ct and isinstance(ct.get("parts"), list):
        for p in ct["parts"]:
            if p is None:
                continue
            if isinstance(p, str):
                out.append(p)
            elif isinstance(p, dict):
                pk = p.get("content_type") or ""
                if p.get("text") and isinstance(p.get("text"), str):
                    out.append(p["text"])
                elif pk == "image_asset_pointer":
                    out.append("[Image: " + clean(p.get("asset_pointer")) + "]")
                else:
                    out.append(dump(p))
            else:
                out.append(clean(p))
    elif kind == "thoughts":
        for t in ct.get("thoughts") or []:
            if isinstance(t, dict):
                vals = [clean(t.get(k)) for k in ("summary", "content") if t.get(k)]
                out.append("\n".join(vals))
            else:
                out.append(clean(t))
    else:
        for k in ("text", "content", "result", "model_set_context", "user_instructions", "user_profile"):
            if ct.get(k):
                out.append(clean(ct[k]))
        if kind == "user_editable_context":
            pass
    if not any(x for x in out):
        rest = {k: v for k, v in ct.items() if k not in ("content_type",)}
        vals = [v for v in rest.values() if v not in (None, "", [], {})]
        if vals:
            out.append(dump(rest))
    return clean("\n\n".join(x for x in out if x))


def is_main(m):
    role = (m.get("author") or {}).get("role")
    md = m.get("metadata") or {}
    ct = m.get("content") or {}
    kind = ct.get("content_type") if isinstance(ct, dict) else ""
    if md.get("is_visually_hidden_from_conversation"):
        return False
    if role not in ("user", "assistant"):
        return False
    if m.get("recipient") not in (None, "", "all"):
        return False
    return kind in ("text", "multimodal_text", "audio_transcription")



AI_NAME = "ChatGPT (OpenAI)"
VIEWER_VERSION = "0.1.3"
HOME_TITLE = "ChatGPT (OpenAI) conversations saved on this computer"


def D(value):
    return value if isinstance(value, dict) else {}


def first_name(*values):
    for value in values:
        if isinstance(value, str) and value.strip():
            return clean(value.strip())
    return ""


def person_from_data(conv):
    """Find an explicitly stored person or account name; never infer one from conversation text."""
    for key in ("person_name", "account_name", "user_name", "display_name", "user_display_name", "owner_name"):
        name = first_name(conv.get(key))
        if name:
            return name, key
    for key in ("owner", "account", "user", "author", "creator"):
        obj = conv.get(key)
        if isinstance(obj, dict):
            for sub in ("name", "display_name", "displayName", "username", "full_name"):
                name = first_name(obj.get(sub))
                if name:
                    return name, key + "." + sub
            for nested in ("user", "profile"):
                inner = D(obj.get(nested))
                name = first_name(inner.get("name"), inner.get("display_name"), inner.get("displayName"))
                if name:
                    return name, key + "." + nested
    for nid, node in (conv.get("mapping") or {}).items():
        m = D(D(node).get("message"))
        author = D(m.get("author"))
        if author.get("role") != "user":
            continue
        am = D(author.get("metadata"))
        md = D(m.get("metadata"))
        candidates = [
            (author.get("name"), "author.name"),
            (author.get("display_name"), "author.display_name"),
            (am.get("name"), "author.metadata.name"),
            (am.get("display_name"), "author.metadata.display_name"),
            (am.get("displayName"), "author.metadata.displayName"),
            (md.get("user_name"), "metadata.user_name"),
            (md.get("display_name"), "metadata.display_name"),
            (md.get("account_name"), "metadata.account_name"),
        ]
        for value, field in candidates:
            name = first_name(value)
            if name:
                return name, "saved turn " + field
    return "", ""


def classify(m):
    if not m:
        return "", ""
    author = D(m.get("author"))
    role = clean(author.get("role") or "unknown")
    ct = m.get("content")
    kind = D(ct).get("content_type") or ""
    recipient = m.get("recipient")
    if role == "user":
        return "person", ""
    if role == "tool":
        real = clean(D(author.get("metadata")).get("real_author") or "")
        name = author.get("name") or (real[5:] if real.startswith("tool:") else "")
        return "tool_result", clean(name or "(name not recorded)")
    if role == "assistant":
        if recipient and recipient != "all":
            return "tool_call", clean(recipient)
        if kind == "thoughts":
            return "thinking", ""
        if kind in ("reasoning_recap", "reasoning_summary"):
            return "reasoning", ""
        if kind in ("model_editable_context",):
            return "memory", ""
        return "reply", ""
    if role == "system":
        return "system", ""
    return "other", role


def actor_label(category, tool, person):
    return {
        "person": person + " wrote",
        "reply": "ChatGPT replied",
        "tool_call": "ChatGPT used tool " + clean(tool),
        "tool_result": "Tool " + clean(tool) + " returned",
        "thinking": "ChatGPT thinking notes",
        "reasoning": "ChatGPT reasoning summary",
        "memory": "ChatGPT saved context",
        "system": "ChatGPT system instructions",
        "": "Empty node",
    }.get(category, "Turn from " + clean(tool or category))


def pretty_json(value):
    if isinstance(value, str):
        return clean(value)
    return clean(json.dumps(value, ensure_ascii=False, indent=2))


def meaningful(value):
    return value is not None and value != "" and value != [] and value != {}


# Technical bookkeeping remains available in the complete original record.
BOOKKEEPING = {
    "turn_id", "turn_exchange_id", "working_turn_id", "parent_id", "request_id",
    "shared_conversation_id", "can_save", "cot_version", "chime_version",
    "model_slug", "resolved_model_slug", "default_model_slug", "thinking_effort",
    "reasoning_status", "serialization_metadata", "message_source",
    "safe_urls", "tool_icons", "is_visually_hidden_from_conversation",
    "finish_details", "is_complete", "attachments",
}

EXTRA_TITLES = {
    "dil_v2_reasoning": "ChatGPT recorded tool activity, search queries and sources",
    "search_result_groups": "Search results recorded by ChatGPT",
    "content_references": "Citations, files and other content references",
    "genui_components": "Generated objects and components",
    "flora_browser_screenshots": "ChatGPT browser screenshots",
    "invoked_resource": "Resource used by ChatGPT",
    "model_dil_v2": "Generated rendering data",
}


def hidden_flags(m):
    flags = []
    for prefix, obj in (("", m), ("metadata.", D(m.get("metadata"))), ("content.", D(m.get("content")))):
        for k, value in obj.items():
            if value and re.fullmatch(r"(?:is_)?(?:visually_)?hidden(?:_from_conversation)?|hidden_from_user|is_hidden_from_user", k):
                flags.append(prefix + k)
            elif k == "visibility" and isinstance(value, str) and value.lower() in ("hidden", "invisible"):
                flags.append(prefix + k)
    return flags


def content_has_text(ct):
    if not isinstance(ct, dict):
        return meaningful(ct)
    if isinstance(ct.get("parts"), list):
        return any(meaningful(p) for p in ct["parts"])
    for k in ("text", "content", "result", "thoughts", "model_set_context", "user_instructions", "user_profile"):
        if meaningful(ct.get(k)):
            return True
    return False


def turn_content(m, context_queries=None):
    """Return the primary text and additional recorded details, all as inert text."""
    category, tool = classify(m)
    ct = m.get("content") or {}
    md = D(m.get("metadata"))
    text = message_text(m)
    if category in ("tool_call", "tool_result"):
        if not content_has_text(ct):
            text = ("No tool arguments were saved in this turn." if category == "tool_call"
                    else "No returned content was saved in this turn.")
        elif isinstance(ct, dict):
            # Preserve the original arguments or result exactly, including code language.
            if ct.get("content_type") == "code" and isinstance(ct.get("text"), str):
                text = clean(ct["text"])
                if ct.get("language"):
                    text = "Language: " + clean(ct["language"]) + "\n\n" + text
            extra_content = {k: x for k, x in ct.items()
                             if k not in ("content_type", "parts", "text", "content", "result", "language",
                                          "thoughts") and meaningful(x)}
            if extra_content:
                text += "\n\nAdditional tool content:\n" + pretty_json(extra_content)
    elif isinstance(ct, dict):
        if ct.get("content_type") == "thoughts":
            chunks = []
            for t in ct.get("thoughts") or []:
                if isinstance(t, dict):
                    extra = {k: x for k, x in t.items()
                             if k not in ("summary", "content", "finished") and meaningful(x)}
                    if extra:
                        chunks.append(pretty_json(extra))
            if chunks:
                text = "\n\n".join(x for x in [text, "Additional thinking notes:\n" + "\n".join(chunks)] if x)
        elif isinstance(ct.get("parts"), list):
            extra_content = {k: x for k, x in ct.items() if k not in ("content_type", "parts") and meaningful(x)}
            if extra_content:
                text = "\n\n".join(x for x in [text, pretty_json(extra_content)] if x)

    sections = []
    other_fields = []
    queries = []
    qseen = set()

    def find_queries(obj, key=""):
        if isinstance(obj, dict):
            for k, x in obj.items():
                find_queries(x, k)
        elif isinstance(obj, list):
            for x in obj:
                find_queries(x, key)
        elif isinstance(obj, str) and obj.strip() and key.lower() in (
                "q", "query", "queries", "search_query", "search_queries", "search_term", "search_terms"):
            if obj not in qseen:
                qseen.add(obj)
                queries.append(obj)

    def scan_query_source(obj):
        find_queries(obj)
        if isinstance(obj, str):
            try:
                parsed = json.loads(obj)
            except (ValueError, TypeError):
                return
            if isinstance(parsed, (dict, list)):
                find_queries(parsed)

    if category == "tool_call":
        scan_query_source(ct)
        if isinstance(ct, dict):
            for p in ct.get("parts") or []:
                scan_query_source(p)
            scan_query_source(ct.get("text"))
    dil = md.get("dil_v2_reasoning")
    if isinstance(dil, dict):
        scan_query_source(dil.get("appData"))
    for k in ("search_query", "search_queries", "queries", "query"):
        if k in md:
            find_queries(md[k], k)
    if queries:
        sections.append("Search queries:\n" + "\n".join("%d. %s" % (i + 1, q) for i, q in enumerate(queries)))

    simple = []
    priority = ["dil_v2_reasoning", "search_result_groups", "content_references",
                "flora_browser_screenshots", "genui_components", "invoked_resource"]
    keys = [k for k in priority if k in md] + [k for k in md if k not in priority]
    for k in keys:
        x = md[k]
        if not meaningful(x) or k in BOOKKEEPING or k.startswith("poll_"):
            continue
        if k == "dil_v2_reasoning" and isinstance(x, dict) and isinstance(x.get("appData"), dict):
            app = x["appData"]
            items = app.get("items") or []
            if not items and not app.get("tool_count"):
                continue
            shown = {a: b for a, b in app.items() if a not in ("messages", "icon") and meaningful(b)}
            lines = []
            if isinstance(items, list):
                for it in items:
                    if not isinstance(it, dict):
                        lines.append(pretty_json(it))
                        continue
                    filtered = {a: b for a, b in it.items()
                                if a not in ("icon", "moreQueriesLabel", "moreResourcesLabel", "showLessLabel", "isActive")
                                and meaningful(b)}
                    lines.append(pretty_json(filtered))
            rest = {a: b for a, b in shown.items() if a not in ("items", "version")}
            if rest:
                lines.insert(0, pretty_json(rest))
            sections.append(EXTRA_TITLES[k] + ":\n" + "\n\n".join(lines))
            continue
        if k in ("model_dil_v2", "web_search_excluded_hosts", "hide_inline_actions",
                 "disable_turn_actions", "open_thread_summary", "model_switcher_deny",
                 "is_thinking_preamble_message"):
            other_fields.append(k)
            continue
        if k == "content_references" and isinstance(x, list):
            lines = []
            for ref in x:
                if not isinstance(ref, dict):
                    lines.append(pretty_json(ref))
                    continue
                title = "hidden by ChatGPT" if ref.get("type") == "hidden" else clean(ref.get("type") or "reference")
                filtered = {a: b for a, b in ref.items()
                            if a not in ("safe_urls",) and meaningful(b)}
                if ref.get("type") == "hidden" and ref.get("safe_urls"):
                    filtered["safe_urls"] = ref["safe_urls"]
                lines.append("[" + title + "]\n" + pretty_json(filtered))
            sections.append(EXTRA_TITLES[k] + ":\n" + "\n\n".join(lines))
            continue
        if k == "search_result_groups" and isinstance(x, list):
            lines = []
            for group in x:
                if isinstance(group, dict) and isinstance(group.get("entries"), list):
                    for entry in group["entries"]:
                        if isinstance(entry, dict):
                            vals = []
                            for field in ("title", "url", "snippet", "attribution", "pub_date", "ref_id"):
                                if meaningful(entry.get(field)):
                                    vals.append(field + ": " + (clean(entry[field]) if isinstance(entry[field], str)
                                                               else clean(dump(entry[field]))))
                            for field, value in entry.items():
                                if field not in ("type", "title", "url", "snippet", "attribution", "pub_date", "ref_id") and meaningful(value):
                                    vals.append(field + ": " + (value if isinstance(value, str) else clean(dump(value))))
                            lines.append("\n".join(vals))
                        else:
                            lines.append(pretty_json(entry))
                    rest = {a: b for a, b in group.items() if a not in ("type", "entries", "domain") and meaningful(b)}
                    if rest:
                        lines.append(pretty_json(rest))
                else:
                    lines.append(pretty_json(group))
            if lines:
                sections.append(EXTRA_TITLES[k] + ":\n\n" + "\n\n".join(x for x in lines if x))
            continue
        if isinstance(x, (str, int, float, bool)) and "\n" not in clean(x) and k not in EXTRA_TITLES:
            value = clean(x)
            if k in ("reasoning_start_time", "reasoning_end_time") and isinstance(x, (int, float)):
                value = fmt_time(x) + " (" + clean(x) + ")"
            simple.append(k + ": " + value)
        else:
            sections.append(EXTRA_TITLES.get(k, k) + ":\n" + pretty_json(x))
    if simple:
        sections.append("Other recorded details:\n" + "\n".join(simple))
    return clean(text), [clean(s) for s in sections], other_fields


def collect_file_details(conv):
    """Collect recorded file metadata across a conversation without inventing missing values."""
    catalog = {}

    def remember(fid, obj=None, name=""):
        fid = clean(fid)
        if not fid:
            return
        f = catalog.setdefault(fid, {"name": "", "size": None, "mime": "", "library_file_id": "", "paths": []})
        if name and not f["name"]:
            f["name"] = clean(name)
        if isinstance(obj, dict):
            if not f["name"]:
                f["name"] = first_name(obj.get("name"), obj.get("file_name"), obj.get("filename"),
                                       obj.get("title") if fid else "")
            if f["size"] is None:
                for k in ("size", "size_bytes", "bytes", "file_size"):
                    if obj.get(k) is not None and obj.get(k) != "":
                        f["size"] = obj[k]
                        break
            if not f["mime"]:
                f["mime"] = first_name(obj.get("mime_type"), obj.get("mimeType"), obj.get("mime"),
                                       obj.get("content_type") if isinstance(obj.get("content_type"), str)
                                       and "/" in obj.get("content_type") else "")
            if not f["library_file_id"] and obj.get("library_file_id"):
                f["library_file_id"] = clean(obj["library_file_id"])
        return f

    refs = defaultdict(list)

    def ref(nid, fid):
        if fid not in refs[nid]:
            refs[nid].append(fid)

    nodes = conv.get("mapping") or {}
    # Read explicit attachments first so their exact names take priority.
    for nid, node in nodes.items():
        m = D(D(node).get("message"))
        md = D(m.get("metadata"))
        for j, a in enumerate(md.get("attachments") or []):
            if isinstance(a, dict):
                fid = a.get("id") or ("attachment-without-id:%s:%d" % (nid, j))
                remember(fid, a)
                ref(nid, clean(fid))
        for cr in md.get("content_references") or []:
            if isinstance(cr, dict) and cr.get("type") in ("file", "attachment", "image") and (
                    cr.get("id") or cr.get("file_id") or cr.get("name")):
                fid = cr.get("id") or cr.get("file_id") or ("reference-without-id:%s:%s" % (nid, cr.get("name")))
                remember(fid, cr)
                ref(nid, clean(fid))

    for nid, node in nodes.items():
        m = D(D(node).get("message"))
        if not m:
            continue

        def walk(obj, path):
            if isinstance(obj, list):
                for x in obj:
                    walk(x, path)
                return
            if isinstance(obj, dict):
                for key in ("asset_pointer", "audio_asset_pointer"):
                    fid = file_id_from_pointer(obj.get(key))
                    if fid:
                        remember(fid, obj)
                        ref(nid, fid)
                fid = obj.get("file_id")
                if isinstance(fid, str) and fid:
                    remember(fid, obj)
                    ref(nid, fid)
                for k, x in obj.items():
                    if k == "validationWarnings":
                        continue
                    walk(x, path + "." + k)
            elif isinstance(obj, str):
                if obj.startswith(("sediment://", "file-service://")):
                    fid = file_id_from_pointer(obj)
                    if fid:
                        remember(fid)
                        ref(nid, fid)
                if "sandbox:/mnt/data/" in obj:
                    for match in SANDBOX.finditer(obj):
                        from urllib.parse import unquote
                        p = unquote(match.group(1))
                        role = D(m.get("author")).get("role")
                        sid = "sandbox:%s:%s" % (m.get("id") or nid, p)
                        remember(sid, name=p.split("/")[-1])
                        catalog[sid]["paths"] = [p]
                        catalog[sid]["sandbox"] = True
                        ref(nid, sid)
        walk(m.get("content"), "content")
        walk(m.get("metadata"), "metadata")
    return catalog, refs

def inside(root, path):
    try:
        r = os.path.realpath(root)
        p = os.path.realpath(path)
        return os.path.commonpath([r, p]) == r
    except ValueError:
        return False


SCHEMA = """
CREATE TABLE conversations (
 id INTEGER PRIMARY KEY, cid TEXT, title TEXT, updated REAL, created TEXT,
 updated_text TEXT, source TEXT, sha256 TEXT, integrity TEXT,
 nodes INTEGER, messages INTEGER, main_messages INTEGER, other_messages INTEGER
);
CREATE TABLE nodes (
 id INTEGER PRIMARY KEY, conv INTEGER, node_id TEXT, role TEXT, kind TEXT,
 time TEXT, label TEXT, parent TEXT, main INTEGER, raw BLOB,
 UNIQUE(conv,node_id)
);
CREATE TABLE pieces (
 id INTEGER PRIMARY KEY, conv INTEGER, node INTEGER, part INTEGER,
 parts INTEGER, text TEXT, extra INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE turn_info (
 node INTEGER PRIMARY KEY, category TEXT, tool TEXT, model TEXT, details TEXT
);
CREATE TABLE conversation_info (
 conv INTEGER PRIMARY KEY, person TEXT, person_source TEXT, counts TEXT,
 default_model TEXT, settings BLOB
);
CREATE TABLE file_info (
 conv INTEGER, fid TEXT, details TEXT, side TEXT, PRIMARY KEY(conv,fid)
);
CREATE INDEX pieces_node ON pieces(node,part);
CREATE TABLE branches (
 conv INTEGER, branch INTEGER, title TEXT, PRIMARY KEY(conv,branch)
);
CREATE TABLE ordering (
 conv INTEGER, branch INTEGER, pos INTEGER, piece INTEGER
);
CREATE INDEX ordering_idx ON ordering(conv,branch,pos);
CREATE TABLE files (
 id INTEGER PRIMARY KEY, conv INTEGER, node INTEGER, fid TEXT, name TEXT,
 path TEXT, expected_sha TEXT
);
CREATE INDEX files_node ON files(node);
CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT);
"""

PIECE_CHARS = 5000
PAGE_PIECES = 15
LIST_SIZE = 30


def build(source, dbpath, report_lines):
    def note(s):
        report_lines.append(s)

    if source.is_dir():
        root = source
        cdir = source / "conversations"
        if not cdir.is_dir():
            raise ValueError("The archive folder has no conversations folder: " + str(source))
        inputs = sorted(cdir.glob("*.json"))
    elif source.is_file():
        root = source.parent
        inputs = [source]
    else:
        raise ValueError("Not found: " + str(source))

    manifests = {}
    if source.is_dir():
        for mf in sorted(root.glob("manifest-*.tsv")):
            try:
                _, rows = read_tsv(str(mf))
            except Exception as e:
                note("Could not read manifest %s: %s" % (mf.name, e))
                continue
            for r in rows:
                if r.get("relative_path"):
                    manifests[r["relative_path"]] = r

    db = sqlite3.connect(str(dbpath))
    db.executescript(SCHEMA)
    indexed_ids = set()
    totals = defaultdict(int)

    for fp in inputs:
        rel = str(fp.relative_to(root)) if source.is_dir() else fp.name
        try:
            if not inside(root, fp):
                raise ValueError("file points outside the archive folder")
            data = fp.read_bytes()
            conv = json.loads(data.decode("utf-8-sig"))
            if not isinstance(conv, dict) or not isinstance(conv.get("mapping"), dict):
                raise ValueError("not a single ChatGPT conversation with a mapping")
            db.execute("SAVEPOINT conversation")
            try:
                add_conversation(db, conv, fp, rel, hashlib.sha256(data).hexdigest(),
                                 source, root, manifests, totals, note)
                db.execute("RELEASE conversation")
            except Exception:
                db.execute("ROLLBACK TO conversation")
                db.execute("RELEASE conversation")
                raise
            cid = conv.get("conversation_id") or conv.get("id") or ""
            indexed_ids.add(cid)
            del data, conv
        except Exception as e:
            totals["unreadable_conversations"] += 1
            note("Could not index %s: %s" % (rel, e))
        db.commit()

    if source.is_dir():
        idx = sorted(p for p in (root / "index").glob("chatgpt-index-*.tsv")
                     if "failures" not in p.name) if (root / "index").is_dir() else []
        if idx:
            try:
                _, rows = read_tsv(str(idx[-1]))
                missing = [r for r in rows if r.get("conversation_id") not in indexed_ids]
                totals["indexed_but_not_saved"] = len(missing)
                for r in missing:
                    note("In the index but not available: %s\t%s" %
                         (r.get("conversation_id", ""), r.get("title", "")))
            except Exception as e:
                note("Could not read index: %s" % e)

    db.execute("CREATE INDEX ordering_piece ON ordering(conv,branch,piece)")
    search_kind = "substring"
    try:
        db.execute("CREATE VIRTUAL TABLE search USING fts5(text, content='pieces', content_rowid='id', tokenize='trigram')")
        db.execute("INSERT INTO search(search) VALUES('rebuild')")
        search_kind = "trigram"
    except sqlite3.OperationalError:
        db.execute("DROP TABLE IF EXISTS search")

    db.executemany("INSERT INTO meta VALUES (?,?)", [
        ("source", str(source)),
        ("root", str(root)),
        ("built", datetime.datetime.now(TZ).strftime("%Y-%m-%d %H:%M:%S %Z")),
        ("search", search_kind),
    ])
    db.commit()
    counts = {
        "conversations": db.execute("SELECT count(*) FROM conversations").fetchone()[0],
        "nodes": db.execute("SELECT count(*) FROM nodes").fetchone()[0],
        "turns": db.execute("SELECT coalesce(sum(messages),0) FROM conversations").fetchone()[0],
        "pieces": db.execute("SELECT count(*) FROM pieces").fetchone()[0],
    }
    counts.update(totals)
    db.close()
    return counts


def add_conversation(db, conv, fp, rel, digest, source, root, manifests, totals, note):
    cid = clean(conv.get("conversation_id") or conv.get("id") or fp.stem)
    mapping = conv["mapping"]
    integrity = "No manifest checksum"
    if source.is_dir() and rel in manifests:
        expected = manifests[rel].get("sha256")
        if expected:
            integrity = "Checksum matches manifest" if expected == digest else "Checksum differs from manifest"
            if expected != digest:
                totals["checksum_mismatches"] += 1
                note("Checksum differs from manifest: " + rel)

    messages = sum(1 for n in mapping.values() if n and n.get("message"))
    mains = sum(1 for n in mapping.values() if n and n.get("message") and is_main(n["message"]))
    cur = db.execute(
        """INSERT INTO conversations(cid,title,updated,created,updated_text,source,sha256,integrity,
           nodes,messages,main_messages,other_messages) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)""",
        (cid, clean(conv.get("title") or "(Untitled)"), epoch(conv.get("update_time") or conv.get("create_time")),
         fmt_time(conv.get("create_time")), fmt_time(conv.get("update_time")), rel, digest, integrity,
         len(mapping), messages, mains, messages - mains))
    ci = cur.lastrowid

    children = defaultdict(list)
    for nid, n in mapping.items():
        if not isinstance(n, dict):
            raise ValueError("invalid node " + str(nid))
        parent = n.get("parent")
        if parent in mapping:
            children[parent].append(nid)

    def path_to(end):
        out, seen = [], set()
        x = end
        while x in mapping and x not in seen:
            seen.add(x)
            out.append(x)
            x = mapping[x].get("parent")
        if x is not None and x not in mapping:
            note("Conversation %s: parent node missing: %s" % (ci, x))
        elif x in seen:
            note("Conversation %s: cycle among nodes near %s" % (ci, x))
        out.reverse()
        return out

    current = conv.get("current_node")
    leaves = [nid for nid in mapping if not children.get(nid)]
    ends = []
    if current in mapping:
        ends.append(current)
    elif mapping:
        note("Conversation %s: current node is missing; showing another branch first." % ci)
    for leaf in leaves:
        if leaf not in ends:
            ends.append(leaf)

    branches = []
    for end in ends:
        branches.append((end, path_to(end)))

    # Stable tree order, current branch first.
    order, seen = [], set()
    if branches:
        for nid in branches[0][1]:
            if nid not in seen:
                seen.add(nid)
                order.append(nid)
    roots = [nid for nid, n in mapping.items() if n.get("parent") not in mapping]
    stack = list(reversed(roots))
    visited = set()
    while stack or len(seen) < len(mapping):
        if not stack:
            remaining = next((nid for nid in mapping if nid not in seen and nid not in visited), None)
            if remaining is None:
                remaining = next((nid for nid in mapping if nid not in seen), None)
            if remaining is None:
                break
            stack.append(remaining)
        nid = stack.pop()
        if nid in visited:
            continue
        visited.add(nid)
        if nid not in seen:
            seen.add(nid)
            order.append(nid)
        stack.extend(reversed(children.get(nid, [])))

    global_files, global_sandbox = extract_files(conv)
    fdir = root / "files" / sanitize(cid, 80)
    present = []
    if source.is_dir() and fdir.is_dir() and inside(root, fdir):
        present = sorted(p.name for p in fdir.iterdir() if p.is_file() and inside(root, p))
    referenced = set()
    attached_keys = set()

    def add_file(node_db, key, name, allow_name=False):
        safe = sanitize(key.replace("sandbox:", "sandbox_", 1) if key.startswith("sandbox:") else key, 120)
        matches = [p for p in present if p.startswith(safe + "_")]
        if not matches and allow_name and name:
            wanted = "_" + sanitize(name, 140)
            matches = [p for p in present if p.endswith(wanted)]
        if matches:
            for p in matches:
                path = fdir / p
                r = str(path.relative_to(root))
                sha = manifests.get(r, {}).get("sha256", "")
                db.execute("INSERT INTO files(conv,node,fid,name,path,expected_sha) VALUES (?,?,?,?,?,?)",
                           (ci, node_db, clean(key), clean(name or p), r, sha))
                referenced.add(p)
        else:
            db.execute("INSERT INTO files(conv,node,fid,name,path,expected_sha) VALUES (?,?,?,?,NULL,'')",
                       (ci, node_db, clean(key), clean(name or key)))

    name_to_key = {}
    for k, f in global_files.items():
        if f.get("name"):
            name_to_key.setdefault(f["name"], k)

    catalog, detailed_refs = collect_file_details(conv)

    # Default order follows the current branch and inserts each other branch
    # at the exact point where it separates from the current branch.
    current_path = set(branches[0][1]) if branches else set()
    default_sequence = []
    default_seen = set()
    starts = ([branches[0][1][0]] if branches and branches[0][1] else []) + roots + list(mapping)
    for start in starts:
        stack2 = [start]
        while stack2:
            x = stack2.pop()
            if x in default_seen:
                continue
            default_seen.add(x)
            default_sequence.append(x)
            cs = children.get(x, [])
            following = [c for c in cs if c not in current_path] + [c for c in cs if c in current_path]
            stack2.extend(reversed(following))
    # Put records that are part of any cycle problem into the complete default sequence too.
    for x in order:
        if x not in default_seen:
            default_seen.add(x)
            default_sequence.append(x)

    turn_counts = defaultdict(int)
    node_pieces = {}
    node_ids = {}
    for seq, nid in enumerate(order):
        n = mapping[nid]
        m = n.get("message")
        category, tool, model = "", "", ""
        sections, other_fields = [], []
        if m:
            role = clean((m.get("author") or {}).get("role") or "unknown")
            ct = m.get("content") or {}
            kind = clean(ct.get("content_type") or "") if isinstance(ct, dict) else ""
            md = D(m.get("metadata"))
            category, tool = classify(m)
            turn_counts[category] += 1
            model = first_name(md.get("model_slug"), md.get("resolved_model_slug"), m.get("model_slug"), md.get("model"), m.get("model"))
            labels = []
            hidden = hidden_flags(m)
            if hidden:
                labels.append("hidden by ChatGPT (" + ", ".join(hidden) + ")")
            if md.get("tool_hide_expanded_content"):
                labels.append("tool details hidden by ChatGPT (metadata.tool_hide_expanded_content)")
            if any(isinstance(cr, dict) and cr.get("type") == "hidden" for cr in (md.get("content_references") or [])):
                labels.append("contains references hidden by ChatGPT")
            if md.get("is_redacted"):
                labels.append("redacted by ChatGPT")
            finish = D(md.get("finish_details"))
            finish_type = clean(finish.get("type") or "")
            status = clean(m.get("status") or "")
            content_preview = message_text(m) if kind == "reasoning_recap" else ""
            if (finish_type in ("interrupted", "cancelled", "canceled", "stopped", "error", "max_tokens")
                    or status in ("interrupted", "cancelled", "canceled", "stopped", "failed")
                    or content_preview.strip().lower() == "stopped thinking"):
                reason = clean(finish.get("reason") or finish_type or status or content_preview)
                labels.append("Stopped or interrupted (" + reason + ")")
                turn_counts["stopped"] += 1
            if nid not in current_path:
                labels.append("Other branch, outside the current branch")
            if len(children.get(nid, [])) > 1:
                labels.append("Branches into %d paths here" % len(children[nid]))
            text, sections, other_fields = turn_content(m)
            dil = D(md.get("dil_v2_reasoning"))
            items = D(dil.get("appData")).get("items") or []
            if isinstance(items, list):
                turn_counts["recorded_tool_activity"] += len(items)
        else:
            role, kind, labels, text = "", "", ["Empty node (no turn)"], ""
            if nid not in current_path:
                labels.append("Other branch, outside the current branch")
            if len(children.get(nid, [])) > 1:
                labels.append("Branches into %d paths here" % len(children[nid]))

        raw = zlib.compress(dump(n).encode("utf-8", "surrogatepass"))
        cur = db.execute(
            "INSERT INTO nodes(conv,node_id,role,kind,time,label,parent,main,raw) VALUES (?,?,?,?,?,?,?,?,?)",
            (ci, nid, role, kind, fmt_time(m.get("create_time")) if m else "",
             "; ".join(labels), clean(n.get("parent") or ""), int(bool(m and is_main(m))), raw))
        node_db = cur.lastrowid
        chunks = [(text[i:i + PIECE_CHARS], 0) for i in range(0, len(text), PIECE_CHARS)] or [("", 0)]
        if sections:
            extra_text = "\n\n".join(sections)
            chunks += [(extra_text[i:i + PIECE_CHARS], 1) for i in range(0, len(extra_text), PIECE_CHARS)]
        ids = []
        for j, (chunk, extra) in enumerate(chunks):
            c = db.execute("INSERT INTO pieces(conv,node,part,parts,text,extra) VALUES (?,?,?,?,?,?)",
                           (ci, node_db, j + 1, len(chunks), chunk, extra))
            ids.append(c.lastrowid)
        node_pieces[nid] = ids
        node_ids[nid] = node_db
        if m:
            details = {
                "turn_id": clean(m.get("id") or nid),
                "other_fields": other_fields,
                "channel": clean(m.get("channel") or ""),
                "status": clean(m.get("status") or ""),
                "recipient": clean(m.get("recipient") or ""),
            }
            db.execute("INSERT INTO turn_info VALUES (?,?,?,?,?)",
                       (node_db, category, tool, model, dump(details)))

        if m:
            lf, ls = extract_files({"mapping": {nid: n}})
            for k, f in lf.items():
                add_file(node_db, k, f.get("name") or global_files.get(k, {}).get("name", ""))
                attached_keys.add(k)
            # Sandbox references suppressed locally or globally are matched by name.
            all_sandbox = dict(ls)
            if role == "assistant":
                for path in re.findall(r"sandbox:(/mnt/data/[^\s)\]\"'<>\\]+)", text):
                    from urllib.parse import unquote
                    path = unquote(path)
                    all_sandbox.setdefault("sandbox:%s:%s" % (m.get("id") or nid, path), path.split("/")[-1])
            for k, name in all_sandbox.items():
                if name in name_to_key:
                    gk = name_to_key[name]
                    if gk not in lf:
                        add_file(node_db, gk, name)
                        attached_keys.add(gk)
                else:
                    add_file(node_db, k, name)
                    attached_keys.add(k)

        if m:
            existing = {r[0] for r in db.execute("SELECT fid FROM files WHERE node=?", (node_db,))}
            for fid in detailed_refs.get(nid, []):
                info = catalog[fid]
                key = fid
                if info.get("sandbox") and info.get("name") in name_to_key:
                    key = name_to_key[info["name"]]
                    alias = catalog.setdefault(key, {"name": info["name"], "size": None, "mime": "",
                                                     "library_file_id": "", "paths": []})
                    for path in info.get("paths", []):
                        if path not in alias["paths"]:
                            alias["paths"].append(path)
                if key not in existing:
                    add_file(node_db, key, catalog[key].get("name") or global_files.get(key, {}).get("name", ""))
                    attached_keys.add(key)
                    existing.add(key)

    # Keep every saved attachment reachable, even if no turn identifies it.
    for p in present:
        if p not in referenced:
            r = str((fdir / p).relative_to(root))
            db.execute("INSERT INTO files(conv,node,fid,name,path,expected_sha) VALUES (?,NULL,?,?,?,?)",
                       (ci, "", p, r, manifests.get(r, {}).get("sha256", "")))

    missing_files = db.execute(
        "SELECT count(DISTINCT fid) FROM files WHERE conv=? AND path IS NULL", (ci,)).fetchone()[0]
    totals["missing_attachment_references"] += missing_files

    # Attribute each distinct file to the first side that attached or referred to it.
    # A person's explicit attachment takes priority if both sides refer to the same file.
    side_by_file = {}
    for x in default_sequence:
        m0 = mapping[x].get("message")
        if m0 and D(m0.get("author")).get("role") == "user":
            for a0 in D(m0.get("metadata")).get("attachments") or []:
                if isinstance(a0, dict) and a0.get("id"):
                    side_by_file[clean(a0["id"])] = "person"
    file_rows = db.execute(
        "SELECT f.*, n.role, n.node_id FROM files f LEFT JOIN nodes n ON n.id=f.node WHERE f.conv=? ORDER BY f.id",
        (ci,)).fetchall()
    position = {x: i for i, x in enumerate(default_sequence)}
    file_rows.sort(key=lambda r: position.get(r[8], len(position)) if r[8] is not None else len(position))
    for fr in file_rows:
        _, _, _, fid, fname, fpath, _, role, _ = fr
        key = fid if fid else "unlinked:" + clean(fpath)
        if key not in side_by_file:
            side_by_file[key] = "person" if role == "user" else ("chatgpt" if role in ("assistant", "tool") else "other")
        info = dict(catalog.get(fid) or {"name": "", "size": None, "mime": "", "library_file_id": "", "paths": []})
        if not info.get("name"):
            info["name"] = first_name(global_files.get(fid, {}).get("name"), info.get("name"))
            if not info["name"] and fname and fname != fid:
                info["name"] = fname
        if fpath:
            try:
                info["local_size"] = (root / fpath).stat().st_size
            except OSError:
                pass
    for key, side in side_by_file.items():
        turn_counts[side + "_files"] += 1
    for fr in file_rows:
        fid = fr[3]
        if fid in catalog:
            db.execute("INSERT OR REPLACE INTO file_info(conv,fid,details,side) VALUES (?,?,?,?)",
                       (ci, fid, dump(catalog[fid]), side_by_file[fid]))
        else:
            key = fid if fid else "unlinked:" + clean(fr[5])
            db.execute("INSERT OR REPLACE INTO file_info(conv,fid,details,side) VALUES (?,?,?,?)",
                       (ci, fid, dump({"name": fr[4], "size": None, "mime": "", "paths": []}), side_by_file[key]))
    person, person_source = person_from_data(conv)
    settings = {k: value for k, value in conv.items() if k not in ("mapping", "linear_conversation")}
    db.execute("INSERT INTO conversation_info VALUES (?,?,?,?,?,?)",
               (ci, person, person_source, dump(dict(turn_counts)), clean(conv.get("default_model_slug") or ""),
                zlib.compress(dump(settings).encode("utf-8", "surrogatepass"))))

    def store_order(branch, nids):
        pos = 0
        rows = []
        for nid in nids:
            for pid in node_pieces.get(nid, []):
                rows.append((ci, branch, pos, pid))
                pos += 1
        db.executemany("INSERT INTO ordering VALUES (?,?,?,?)", rows)

    # 10000000 is not needed; use separate positive branch numbers.
    # Duplicate branch ordering would cost space for highly branched conversations.
    # Store current branch, alternative branches, and the complete record.
    for bi, (end, path) in enumerate(branches):
        excerpt = ""
        for nid in reversed(path):
            m = mapping[nid].get("message")
            if m and is_main(m):
                excerpt = " ".join(message_text(m).split())[:90]
                if excerpt:
                    break
        title = ("Current branch" if bi == 0 and end == current else "Other branch %d" % (bi + 1))
        if excerpt:
            title += " (ends: " + excerpt + ")"
        db.execute("INSERT INTO branches VALUES (?,?,?)", (ci, bi, title))
        store_order(bi, path)
    store_order(-1, order)
    store_order(-2, default_sequence)


def count_lines(counts, person):
    c = counts or {}
    lines = [
        "%s wrote: %d turns" % (person, c.get("person", 0)),
        "ChatGPT replied: %d turns" % c.get("reply", 0),
        "Tool calls: %d" % c.get("tool_call", 0),
        "Tool results: %d" % c.get("tool_result", 0),
        "ChatGPT thinking notes: %d" % c.get("thinking", 0),
        "ChatGPT reasoning summaries: %d" % c.get("reasoning", 0),
    ]
    other = sum(c.get(k, 0) for k in ("memory", "system", "other"))
    if other:
        lines.append("Other system, context or unidentified turns: %d" % other)
    lines += [
        "Attachments and files from %s: %d" % (person, c.get("person_files", 0)),
        "Attachments and files from ChatGPT: %d" % c.get("chatgpt_files", 0),
    ]
    if c.get("other_files"):
        lines.append("Files not attributed to either side: %d" % c["other_files"])
    if c.get("recorded_tool_activity"):
        lines.append("Additional tool activities recorded within turns: %d" % c["recorded_tool_activity"])
    return lines


def latest_person_setting(parent):
    saved = []
    for folder in parent.glob("ChatGPT-viewer-*"):
        if folder.is_symlink() or not folder.is_dir() or not inside(parent, folder):
            continue
        for f in folder.glob("person-name-setting-*.json"):
            if f.is_symlink() or not f.is_file():
                continue
            try:
                d = json.loads(f.read_text(encoding="utf-8"))
                if isinstance(d, dict) and isinstance(d.get("person_name"), str) and isinstance(d.get("saved_ns"), int):
                    saved.append((d["saved_ns"], d["person_name"]))
            except (OSError, ValueError):
                pass
    return max(saved)[1] if saved else ""


CSS = """article.tool{border-left:7px solid #654000}
.notice{border:2px solid #654000;background:#fff8df;color:#111;padding:8px 10px;margin:8px 0;overflow-wrap:anywhere}
.ai{font-weight:700;font-size:1.15rem;color:#111;margin:0}
h3{font-size:1.05rem;margin:14px 0 6px}
.record-details{border-top:1px solid #555;margin-top:12px;padding-top:8px}

body{font-family:system-ui,sans-serif;font-size:19px;line-height:1.55;color:#111;background:#fff;margin:0}
main{max-width:1100px;margin:0 auto;padding:20px 24px 60px}
a{color:#003c9d;text-decoration:underline}
h1{font-size:1.7rem;line-height:1.25}h2{font-size:1.2rem;margin:0 0 8px}
nav{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:16px 0}
article,li.item{border:1px solid #333;border-radius:5px;padding:16px;margin:14px 0;background:#fff}
article.user{border-left:7px solid #003c9d}article.assistant{border-left:7px solid #075c32}
article:target{outline:3px solid #8a3b00}
.meta{font-size:.9rem;color:#222;margin-bottom:10px;overflow-wrap:anywhere}
.text{white-space:pre-wrap;overflow-wrap:anywhere;font-family:inherit;margin:0}
.content{font-family:inherit;font-size:1rem}
ul.list{padding:0;list-style:none}
input[type=search],input[type=text],select,button{font:inherit;color:#111;background:#fff;border:2px solid #333;border-radius:4px;padding:6px 9px;max-width:100%}
button{cursor:pointer;font-weight:600}
input[type=search]{width:28rem}
form{margin:14px 0}
.problem{border:2px solid #9b1c1c;background:#fff4f4;color:#111;padding:12px;margin:12px 0}
img{max-width:100%;height:auto;display:block;margin:8px 0}
code{overflow-wrap:anywhere}
:focus{outline:3px solid #8a3b00;outline-offset:2px}
@media(max-width:600px){main{padding:12px}body{font-size:18px}}
"""


def linkify(text):
    out = []
    last = 0
    for m in re.finditer(r"https?://[^\s<>\"']+", text):
        url = m.group(0).rstrip(".,;:!?)]}")
        out.append(E(text[last:m.start()]))
        host = urlparse(url).hostname or ""
        if host in ("localhost", "127.0.0.1", "::1"):
            out.append("<code>" + E(url) + "</code>")
        else:
            out.append('<a href="%s" rel="noopener noreferrer">%s</a>' % (E(url), E(url)))
        last = m.start() + len(url)
    out.append(E(text[last:]))
    return "".join(out)


def number(q, key, default=1):
    try:
        return max(1, int(q.get(key, [str(default)])[0]))
    except (ValueError, TypeError):
        return default


class Handler(BaseHTTPRequestHandler):
    server_version = "ChatGPTArchiveViewer/0.1.3"

    def log_message(self, fmt, *args):
        pass

    def send_bytes(self, data, content_type="text/html; charset=utf-8", status=200, extra=None):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Content-Security-Policy",
                         "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; "
                         "media-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'")
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(data)

    def url(self, path="", **params):
        params = {k: v for k, v in params.items() if v is not None and v != ""}
        return "/" + self.server.token + "/" + path + ("?" + urlencode(params) if params else "")

    def a(self, label, path="", **params):
        return '<a href="%s">%s</a>' % (E(self.url(path, **params)), E(label))

    def page(self, title, body, status=200):
        home = self.url()
        search = self.url("search")
        full_title = AI_NAME + " — " + title
        doc = (
            '<!doctype html><html lang="en"><head><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width,initial-scale=1">'
            '<title>%s</title><style>%s</style></head><body><main>'
            '<p class="ai">%s</p>'
            '<nav><a href="%s">All saved ChatGPT (OpenAI) conversations</a>%s</nav>'
            '<form action="%s" method="get"><label for="q">Search all saved turns, including hidden turns and other branches</label><br>'
            '<input id="q" type="search" name="q" value="%s"> <button type="submit">Search</button></form>'
            '%s</main></body></html>'
        ) % (E(full_title), CSS, E(HOME_TITLE), E(home), self.a("Person's name setting", "person-name"),
             E(search), E(getattr(self, "query_text", "")), body)
        self.send_bytes(doc.encode("utf-8"), status=status)

    def conv_info(self, db, ci):
        row = db.execute("SELECT person,person_source,counts,default_model FROM conversation_info WHERE conv=?", (ci,)).fetchone()
        override = getattr(self.server, "person_name", "")
        stored = row["person"] if row else ""
        return {
            "person": override or stored or "Person",
            "source": ("viewer's person-name setting" if override else
                       ("saved data: " + row["person_source"] if row and stored else "default; no account name in saved data")),
            "counts": json.loads(row["counts"]) if row else {},
            "default_model": row["default_model"] if row else "",
        }

    def node_label(self, db, node):
        r = db.execute("""SELECT n.conv,n.role,t.category,t.tool,t.model,t.details
                          FROM nodes n LEFT JOIN turn_info t ON t.node=n.id WHERE n.id=?""", (node,)).fetchone()
        if not r:
            return "Empty node", "", {}
        person = self.conv_info(db, r["conv"])["person"]
        return actor_label(r["category"] or "", r["tool"] or "", person), r["model"] or "", json.loads(r["details"] or "{}")

    def pager(self, page, total, size, path, **params):
        pages = max(1, (total + size - 1) // size)
        out = ['<nav aria-label="Pages">']
        if page > 1:
            out.append(self.a("Previous page", path, page=page - 1, **params))
        out.append("<strong>Page %d of %d</strong>" % (page, pages))
        if page < pages:
            out.append(self.a("Next page", path, page=page + 1, **params))
        out.append("</nav>")
        return "".join(out), pages

    def do_GET(self):
        try:
            self.handle_get()
        except (BrokenPipeError, ConnectionResetError):
            pass
        except Exception:
            with open(self.server.error_log, "a", encoding="utf-8") as f:
                f.write(traceback.format_exc() + "\n")
            self.page("Viewer error", '<div class="problem">The viewer could not open this page. Details were written to %s.</div>' %
                      E(self.server.error_log), 500)

    def handle_get(self):
        port = self.server.server_address[1]
        host = self.headers.get("Host", "")
        if host not in ("127.0.0.1:%d" % port, "localhost:%d" % port):
            self.send_bytes(b"ChatGPT (OpenAI) viewer: Forbidden", "text/plain", 403)
            return
        u = urlparse(self.path)
        prefix = "/" + self.server.token + "/"
        if not u.path.startswith(prefix):
            self.send_bytes(b"ChatGPT (OpenAI) viewer: Not found", "text/plain", 404)
            return
        route = u.path[len(prefix):]
        q = parse_qs(u.query)
        self.query_text = q.get("q", [""])[0].strip() if route == "search" else ""
        uri = Path(self.server.dbpath).resolve().as_uri() + "?mode=ro"
        db = sqlite3.connect(uri, uri=True)
        db.row_factory = sqlite3.Row
        self.active_db = db
        try:
            if route == "":
                return self.list_conversations(db, q)
            if route == "conversation":
                return self.conversation(db, q)
            if route == "search":
                return self.search(db, q)
            if route == "record":
                return self.record(db, q)
            if route == "file":
                return self.file(db, q)
            if route == "files":
                return self.file_list(db, q)
            if route == "person-name":
                return self.person_settings(db, q)
            if route == "settings":
                return self.conversation_settings(db, q)
            self.page("Not found", "<h1>Page not found</h1>", 404)
        finally:
            db.close()

    def list_conversations(self, db, q):
        page = number(q, "page")
        title = q.get("title", [""])[0].strip()
        where, args = "", []
        if title:
            where = "WHERE instr(casefold(title), casefold(?)) > 0"
            args = [title]
        db.create_function("casefold", 1, lambda s: (s or "").casefold(), deterministic=True)
        total = db.execute("SELECT count(*) FROM conversations " + where, args).fetchone()[0]
        nav, pages = self.pager(page, total, LIST_SIZE, "", title=title)
        if page > pages:
            page = pages
            nav, pages = self.pager(page, total, LIST_SIZE, "", title=title)
        order = q.get("sort", ["updated"])[0]
        order_sql = {"updated": "updated DESC,id", "title": "title COLLATE NOCASE,id",
                     "size": "messages DESC,id"}.get(order, "updated DESC,id")
        nav, pages = self.pager(page, total, LIST_SIZE, "", title=title, sort=order)
        rows = db.execute("SELECT * FROM conversations " + where + " ORDER BY " + order_sql +
                          " LIMIT ? OFFSET ?", args + [LIST_SIZE, (page - 1) * LIST_SIZE]).fetchall()
        meta = dict(db.execute("SELECT key,value FROM meta").fetchall())
        body = "<h1>%s</h1>" % E(HOME_TITLE)
        body += '<p class="meta">Read from %s on %s. This copy reflects the files at that time.</p>' % (
            E(meta["source"]), E(meta["built"]))
        problems = self.server.problem_count
        if problems:
            body += '<div class="problem">The indexing report contains %d notices or problems. See <code>%s</code>.</div>' % (
                problems, E(self.server.report))
        opts = "".join('<option value="%s"%s>%s</option>' % (v, " selected" if order == v else "", label)
                       for v, label in [("updated", "Most recently updated"), ("title", "Title"),
                                        ("size", "Most turns")])
        body += ('<form action="%s"><label>Find a conversation by title <input type="search" name="title" value="%s"></label> '
                 '<label>Sort by <select name="sort">%s</select></label> <button>Show</button></form>' %
                 (E(self.url()), E(title), opts))
        body += "<p>%d conversations</p>" % total + nav + '<ul class="list">'
        for r in rows:
            info = self.conv_info(db, r["id"])
            body += '<li class="item"><h2>%s</h2><div class="meta">Updated %s. %d turns in total, including all branches.<br>%s<br>Person\'s name: %s (%s).</div></li>' % (
                self.a(r["title"], "conversation", id=r["id"]), E(r["updated_text"]), r["messages"],
                E(" | ".join(count_lines(info["counts"], info["person"]))), E(info["person"]), E(info["source"]))
        body += "</ul>" + nav
        self.page("Conversations saved on this computer", body)


    def branch_query(self, ci, branch, mode):
        sql = """FROM ordering o JOIN pieces p ON p.id=o.piece JOIN nodes n ON n.id=p.node
                 WHERE o.conv=? AND o.branch=?"""
        args = [ci, branch]
        if mode == "read":
            sql += " AND n.main=1 AND p.extra=0"
        elif mode == "full":
            sql += " AND n.role<>''"
        elif mode == "default":
            sql += " AND (n.role<>'' OR instr(n.label,'Branches into')>0)"
        return sql, args

    def conversation(self, db, q):
        ci = number(q, "id")
        c = db.execute("SELECT * FROM conversations WHERE id=?", (ci,)).fetchone()
        if not c:
            return self.page("Not found", "<h1>Conversation not found</h1>", 404)
        info = self.conv_info(db, ci)
        person = info["person"]
        mode = q.get("mode", ["default"])[0]
        if mode not in ("default", "read", "full", "every"):
            mode = "default"
        try:
            branch = int(q.get("branch", ["0"])[0])
        except ValueError:
            branch = 0
        if not db.execute("SELECT 1 FROM branches WHERE conv=? AND branch=?", (ci, branch)).fetchone():
            branch = 0
        if mode == "every":
            branch = -1
        elif mode == "default":
            if "branch" in q:
                mode = "full"
            else:
                branch = -2
        sql, args = self.branch_query(ci, branch, mode)
        total = db.execute("SELECT count(*) " + sql, args).fetchone()[0]
        page = number(q, "page")
        target = q.get("piece", [""])[0]
        if target.isdigit():
            t = db.execute("SELECT o.pos " + sql + " AND p.id=?", args + [int(target)]).fetchone()
            if t:
                before = db.execute("SELECT count(*) " + sql + " AND o.pos<?", args + [t[0]]).fetchone()[0]
                page = before // PAGE_PIECES + 1
        params = dict(id=ci, mode=mode, branch=str(branch) if branch >= 0 else None)
        nav, pages = self.pager(page, total, PAGE_PIECES, "conversation", **params)
        if page > pages:
            page = pages
            nav, pages = self.pager(page, total, PAGE_PIECES, "conversation", **params)

        body = "<h1>%s</h1>" % E(c["title"])
        dates = []
        if c["created"]:
            dates.append("Created " + c["created"] + ".")
        if c["updated_text"]:
            dates.append("Updated " + c["updated_text"] + ".")
        body += '<p class="meta">ChatGPT (OpenAI) conversation %s<br>%sOriginal file: %s<br>SHA-256: %s<br>%s</p>' % (
            E(c["cid"]), E(" ".join(dates)) + "<br>" if dates else "", E(c["source"]), E(c["sha256"]), E(c["integrity"]))
        if info["default_model"]:
            body += '<p class="meta">Conversation default model: <code>%s</code></p>' % E(info["default_model"])
        body += '<p class="meta"><strong>Counts, including all branches:</strong> %s</p>' % E(
            " | ".join(count_lines(info["counts"], person)))
        file_count = db.execute("SELECT count(*) FROM files WHERE conv=?", (ci,)).fetchone()[0]
        selected = str(branch) if branch >= 0 else "0"
        body += "<nav>%s%s%s%s%s%s</nav>" % (
            self.a("Complete sequence, including tools, thinking and other branches", "conversation", id=ci),
            self.a(person + " and ChatGPT only (compact)", "conversation", id=ci, mode="read", branch=selected),
            self.a("Current branch, all turns", "conversation", id=ci, mode="full", branch="0"),
            self.a("Every saved record, including empty nodes", "conversation", id=ci, mode="every"),
            self.a("Files (%d references)" % file_count, "files", id=ci),
            self.a("Conversation settings and other saved fields", "settings", id=ci))
        labels = {
            "default": "Reading the complete saved sequence, including tools, thinking, hidden turns and other branches.",
            "read": "Reading only the compact view: %s and ChatGPT only, on one branch." % person,
            "full": "Reading all turns on the selected branch, including tools, thinking and hidden turns.",
            "every": "Reading every saved record, including other branches and empty nodes.",
        }
        body += "<p><strong>%s</strong> Text is shown as saved.</p>" % E(labels[mode])

        branch_count = db.execute("SELECT count(*) FROM branches WHERE conv=?", (ci,)).fetchone()[0]
        if branch_count > 1 and mode not in ("every",):
            bp = number(q, "bp")
            branches = db.execute("SELECT * FROM branches WHERE conv=? ORDER BY branch LIMIT 50 OFFSET ?",
                                  (ci, (bp - 1) * 50)).fetchall()
            if branch >= 0 and branch not in [b["branch"] for b in branches]:
                branches += db.execute("SELECT * FROM branches WHERE conv=? AND branch=?", (ci, branch)).fetchall()
            opts = "".join('<option value="%d"%s>%s</option>' %
                           (b["branch"], " selected" if b["branch"] == max(branch, 0) else "", E(b["title"]))
                           for b in branches)
            selector_mode = "read" if mode == "read" else "full"
            body += ('<form action="%s"><input type="hidden" name="id" value="%d">'
                     '<input type="hidden" name="mode" value="%s"><label>Open one branch <select name="branch">%s</select></label> '
                     '<button>Open branch</button></form>' % (E(self.url("conversation")), ci, E(selector_mode), opts))
            if branch_count > 50:
                body += "<nav>"
                more = dict(id=ci, mode=mode, branch=str(branch) if branch >= 0 else None)
                if bp > 1:
                    body += self.a("Previous branches", "conversation", bp=bp - 1, **more)
                if bp * 50 < branch_count:
                    body += self.a("More branches", "conversation", bp=bp + 1, **more)
                body += "</nav>"

        body += nav
        rows = db.execute("SELECT p.*, n.node_id,n.role,n.kind,n.time,n.label,t.category,t.tool,t.model,t.details "
                          + sql.replace("WHERE o.conv=?", "LEFT JOIN turn_info t ON t.node=n.id WHERE o.conv=?", 1)
                          + " ORDER BY o.pos LIMIT ? OFFSET ?",
                          args + [PAGE_PIECES, (page - 1) * PAGE_PIECES]).fetchall()
        if not rows:
            body += "<p>There are no turns in this view. Choose another view above.</p>"
        for r in rows:
            heading = actor_label(r["category"] or "", r["tool"] or "", person)
            if r["parts"] > 1:
                if mode == "read":
                    primary = db.execute("SELECT count(*) FROM pieces WHERE node=? AND extra=0", (r["node"],)).fetchone()[0]
                    if primary > 1:
                        heading += " (part %d of %d)" % (r["part"], primary)
                else:
                    heading += " (part %d of %d)" % (r["part"], r["parts"])
            body += '<article id="p%d" class="%s"><h2>%s</h2>' % (r["id"], E(r["role"]), E(heading))
            td = json.loads(r["details"] or "{}")
            details = [x for x in (r["time"], ("Model: " + r["model"]) if r["model"] else "",
                                   ("Content type: " + r["kind"]) if r["kind"] else "",
                                   ("Turn ID: " + td["turn_id"]) if td.get("turn_id") else "") if x]
            body += '<div class="meta">%s &nbsp; %s</div>' % (
                E(" | ".join(details)), self.a("Complete original record", "record", id=r["node"]))
            if r["label"]:
                body += '<div class="notice"><strong>%s</strong></div>' % E(r["label"])
            category = r["category"]
            if r["extra"]:
                body += '<div class="record-details"><div class="text content">%s</div></div>' % linkify(r["text"])
            else:
                if category == "tool_call" and r["part"] == 1:
                    body += "<h3>Arguments sent to %s</h3>" % E(r["tool"])
                elif category == "tool_result" and r["part"] == 1:
                    body += "<h3>Result from %s</h3>" % E(r["tool"])
                body += '<div class="text content">%s</div>' % linkify(r["text"])
            is_last_primary = False
            if not r["extra"]:
                if r["part"] == r["parts"]:
                    is_last_primary = True
                else:
                    nxt = db.execute("SELECT extra FROM pieces WHERE node=? AND part=?", (r["node"], r["part"] + 1)).fetchone()
                    is_last_primary = bool(nxt and nxt["extra"])
            if is_last_primary:
                files = db.execute("SELECT * FROM files WHERE node=? ORDER BY id", (r["node"],)).fetchall()
                if files:
                    side = person if r["role"] == "user" else ("ChatGPT" if r["role"] in ("assistant", "tool") else "This turn")
                    body += "<div><h3>Attachments and file references in this turn by %s</h3><ul>" % E(side) + "".join(
                        "<li>" + self.file_html(f, True) + "</li>" for f in files) + "</ul></div>"
            if mode == "default" and r["part"] == r["parts"] and not r["role"]:
                pass
            if mode != "read" and r["part"] == r["parts"] and td.get("other_fields"):
                body += '<p class="meta">Other saved fields, available in the complete original record: %s.</p>' % E(
                    ", ".join(td["other_fields"]))
            body += "</article>"
        body += nav
        if pages > 1:
            hidden_branch = ('<input type="hidden" name="branch" value="%d">' % branch) if branch >= 0 else ""
            body += ('<form action="%s"><input type="hidden" name="id" value="%d">'
                     '<input type="hidden" name="mode" value="%s">%s'
                     '<label>Go to page <input type="text" inputmode="numeric" name="page" size="5" value="%d"></label> '
                     '<button>Go</button></form>' % (E(self.url("conversation")), ci, E(mode), hidden_branch, page))
        self.page(c["title"], body)

    def file_html(self, f, preview=False):
        db = self.active_db
        detail = db.execute("SELECT details,side FROM file_info WHERE conv=? AND fid=?", (f["conv"], f["fid"])).fetchone()
        info = json.loads(detail["details"]) if detail else {}
        person = self.conv_info(db, f["conv"])["person"]
        side = detail["side"] if detail else "other"
        if not f["node"]:
            side = "other"
        side_text = {"person": "From " + person, "chatgpt": "From ChatGPT"}.get(side, "Side not recorded")
        name = info.get("name") or (f["name"] if f["name"] != f["fid"] else "")
        if not f["path"]:
            out = "<strong>Not saved:</strong> " + E(name or f["name"])
        else:
            out = self.a(name or f["name"], "file", id=f["id"])
        fid = f["fid"] or ""
        if not fid or fid.startswith(("sandbox:", "attachment-without-id:", "reference-without-id:")):
            id_text = "not recorded"
        else:
            id_text = fid
        size = info.get("size")
        mime = info.get("mime") or ""
        fields = [side_text, "Name: " + (name or "not recorded"), "ID: " + id_text]
        for path in info.get("paths") or []:
            fields.append("Path: " + path)
        if info.get("library_file_id"):
            fields.append("Library file ID: " + clean(info["library_file_id"]))
        local_size = None
        if f["path"]:
            root = db.execute("SELECT value FROM meta WHERE key='root'").fetchone()[0]
            local = os.path.join(root, f["path"])
            if inside(root, local) and os.path.isfile(local):
                try:
                    local_size = os.path.getsize(local)
                except OSError:
                    pass
        if size is not None:
            fields.append("Size: %s bytes" % clean(size))
            if local_size is not None and clean(local_size) != clean(size):
                fields.append("Saved local copy: %d bytes" % local_size)
        elif local_size is not None:
            fields.append("Size: %d bytes (saved local copy)" % local_size)
        else:
            fields.append("Size: not recorded")
        guessed = mimetypes.guess_type(f["path"] or name or "")[0] or ""
        if mime:
            fields.append("MIME type: " + mime)
        elif guessed:
            fields.append("MIME type: not recorded (%s inferred from file name)" % guessed)
        else:
            fields.append("MIME type: not recorded")
        out += '<div class="meta">%s</div>' % E(" | ".join(fields))
        if f["path"] and preview:
            preview_mime = mimetypes.guess_type(f["path"])[0] or ""
            if preview_mime in ("image/png", "image/jpeg", "image/gif", "image/webp"):
                out += '<img loading="lazy" src="%s" alt="%s">' % (E(self.url("file", id=f["id"])), E(name or f["name"]))
            elif preview_mime.startswith(("audio/mpeg", "audio/wav", "audio/x-wav", "audio/ogg")):
                out += '<audio controls preload="none" src="%s"></audio>' % E(self.url("file", id=f["id"]))
        return out

    def file_list(self, db, q):
        ci = number(q, "id")
        c = db.execute("SELECT * FROM conversations WHERE id=?", (ci,)).fetchone()
        if not c:
            return self.page("Not found", "<h1>Conversation not found</h1>", 404)
        total = db.execute("SELECT count(*) FROM files WHERE conv=?", (ci,)).fetchone()[0]
        page = number(q, "page")
        nav, pages = self.pager(page, total, LIST_SIZE, "files", id=ci)
        page = min(page, pages)
        nav, pages = self.pager(page, total, LIST_SIZE, "files", id=ci)
        rows = db.execute("SELECT * FROM files WHERE conv=? ORDER BY id LIMIT ? OFFSET ?",
                          (ci, LIST_SIZE, (page - 1) * LIST_SIZE)).fetchall()
        info = self.conv_info(db, ci)
        body = "<h1>Files for %s</h1><p>%s</p>" % (E(c["title"]), self.a("Back to conversation", "conversation", id=ci))
        body += '<p class="meta">%s</p>' % E(" | ".join(count_lines(info["counts"], info["person"])))
        body += nav + '<ul class="list">'
        for f in rows:
            body += '<li class="item">' + self.file_html(f, True)
            if f["node"]:
                p = db.execute("SELECT id FROM pieces WHERE node=? ORDER BY part LIMIT 1", (f["node"],)).fetchone()
                if p:
                    label, model, _ = self.node_label(db, f["node"])
                    href = self.url("conversation", id=ci, piece=p[0]) + "#p%d" % p[0]
                    body += '<div><a href="%s">Open the turn: %s</a></div>' % (E(href), E(label))
            else:
                body += "<div>Saved file not linked to a particular turn.</div>"
            body += "</li>"
        body += "</ul>" + nav
        self.page("Files for " + c["title"], body)

    def conversation_settings(self, db, q):
        ci = number(q, "id")
        c = db.execute("SELECT title FROM conversations WHERE id=?", (ci,)).fetchone()
        row = db.execute("SELECT settings FROM conversation_info WHERE conv=?", (ci,)).fetchone()
        if not c or not row:
            return self.page("Not found", "<h1>Conversation not found</h1>", 404)
        obj = json.loads(zlib.decompress(row["settings"]).decode("utf-8", "surrogatepass"))
        pretty = pretty_json(obj)
        size = 20000
        page = number(q, "page")
        nav, pages = self.pager(page, len(pretty), size, "settings", id=ci)
        page = min(page, pages)
        nav, pages = self.pager(page, len(pretty), size, "settings", id=ci)
        body = "<h1>Conversation settings and other saved fields</h1><p>%s</p><p>%s</p>" % (
            E(c["title"]), self.a("Back to conversation", "conversation", id=ci))
        body += '<p>These are the ChatGPT (OpenAI) fields saved for the whole conversation. Each turn and its metadata is in the complete sequence.</p>'
        body += nav + '<pre class="text">' + E(pretty[(page - 1) * size:page * size]) + "</pre>" + nav
        self.page("Conversation settings: " + c["title"], body)

    def person_settings(self, db, q):
        current = getattr(self.server, "person_name", "")
        body = "<h1>Person's name setting</h1>"
        body += ("<p>Choose the name shown before <strong>wrote</strong>. Leave it empty to use the account name "
                 "stored in each saved ChatGPT (OpenAI) conversation, or <strong>Person</strong> if none is stored. "
                 "This changes only the viewer labels. The setting is saved in a dated file beside the viewer report "
                 "and is used the next time you open this archive.</p>")
        body += ('<form action="%s" method="post"><label>Person\'s name '
                 '<input type="text" name="person_name" maxlength="120" value="%s"></label> '
                 '<button type="submit">Save name</button></form>') % (E(self.url("person-name")), E(current))
        self.page("Person's name setting", body)

    def search(self, db, q):
        text = self.query_text
        if not text:
            return self.page("Search", "<h1>Search</h1><p>Enter a word or phrase.</p>")
        page = number(q, "page")
        kind = db.execute("SELECT value FROM meta WHERE key='search'").fetchone()[0]
        db.create_function("contains_text", 2, lambda a, b: int((b or "").casefold() in (a or "").casefold()),
                           deterministic=True)
        # Search within individual pieces. Adjacent pieces overlap only in the search below.
        base = " FROM pieces p JOIN nodes n ON n.id=p.node JOIN conversations c ON c.id=p.conv "
        if kind == "trigram" and len(text) >= 3:
            phrase = '"' + text.replace('"', '""') + '"'
            where = "WHERE p.id IN (SELECT rowid FROM search WHERE search MATCH ?) AND contains_text(p.text,?)"
            args = [phrase, text]
            # FTS trigram does not fold every Unicode character the same way.
            # Use the exact substring scan if the indexed search finds nothing.
            total = db.execute("SELECT count(*)" + base + where, args).fetchone()[0]
            if total == 0:
                where = "WHERE contains_text(p.text,?)"
                args = [text]
                total = db.execute("SELECT count(*)" + base + where, args).fetchone()[0]
        else:
            where = "WHERE contains_text(p.text,?)"
            args = [text]
            total = db.execute("SELECT count(*)" + base + where, args).fetchone()[0]

        # Rare case: a phrase crosses the boundary between two pieces of one long turn.
        cross = []
        cur = db.execute(
            """SELECT p.id,p.conv,p.node,p.text,a.text AS following, n.role,n.label,c.title
               FROM pieces p JOIN pieces a ON a.node=p.node AND a.part=p.part+1
               JOIN nodes n ON n.id=p.node JOIN conversations c ON c.id=p.conv
               WHERE p.part<p.parts""")
        width = max(1, len(text) - 1)
        cross_count = 0
        for r in cur:
            boundary = r["text"][-width:] + r["following"][:width]
            if text.casefold() in boundary.casefold():
                cross_count += 1
                if cross_count <= 100:
                    cross.append(dict(r))
        # Include boundary matches as additional rows through a temporary approach below.
        grand = total + len(cross)
        nav, pages = self.pager(page, grand, LIST_SIZE, "search", q=text)
        page = min(page, pages)
        nav, pages = self.pager(page, grand, LIST_SIZE, "search", q=text)
        offset = (page - 1) * LIST_SIZE
        rows = [dict(r) for r in db.execute(
            "SELECT p.id,p.conv,p.node,p.text,n.role,n.label,c.title" + base + where +
            " ORDER BY c.updated DESC,p.id LIMIT ? OFFSET ?", args + [LIST_SIZE, offset]).fetchall()]
        if len(rows) < LIST_SIZE:
            start = max(0, offset - total)
            for r in cross[start:start + LIST_SIZE - len(rows)]:
                r["text"] = r["text"] + r["following"]
                rows.append(r)

        body = "<h1>Search results</h1><p>%d matching turn parts for <strong>%s</strong>.</p>" % (grand, E(text))
        if cross_count > 100:
            body += '<div class="problem">Only the first 100 matches crossing a turn-part boundary are included.</div>'
        body += nav + '<ul class="list">'
        for r in rows:
            source = r["text"]
            match = re.search(re.escape(text), source, re.I)
            if match:
                start, end = match.span()
            else:
                start, end = 0, 0
            a = max(0, start - 160)
            b = min(len(source), max(end, start + 1) + 220)
            snippet = ("..." if a else "") + source[a:b] + ("..." if b < len(source) else "")
            href = self.url("conversation", id=r["conv"], piece=r["id"]) + "#p%d" % r["id"]
            body += '<li class="item"><h2><a href="%s">%s</a></h2><div class="meta">%s</div><div class="text">%s</div></li>' % (
                E(href), E(r["title"]), E(" | ".join(x for x in (self.search_label(db, r["node"]), r["label"]) if x)), E(snippet))
        body += "</ul>" + nav
        self.page("Search results", body)

    def search_label(self, db, node):
        label, model, _ = self.node_label(db, node)
        return label + (" | Model: " + model if model else "")

    def do_POST(self):
        try:
            self.handle_post()
        except (BrokenPipeError, ConnectionResetError):
            pass
        except Exception:
            with open(self.server.error_log, "a", encoding="utf-8") as f:
                f.write(traceback.format_exc() + "\n")
            self.page("Viewer error", '<div class="problem">The viewer could not save this setting. Details were written to %s.</div>' %
                      E(self.server.error_log), 500)

    def handle_post(self):
        port = self.server.server_address[1]
        host = self.headers.get("Host", "")
        if host not in ("127.0.0.1:%d" % port, "localhost:%d" % port):
            self.send_bytes(b"ChatGPT (OpenAI) viewer: Forbidden", "text/plain", 403)
            return
        u = urlparse(self.path)
        if u.path != "/" + self.server.token + "/person-name":
            self.send_bytes(b"ChatGPT (OpenAI) viewer: Not found", "text/plain", 404)
            return
        origin = self.headers.get("Origin")
        allowed = {"http://127.0.0.1:%d" % port, "http://localhost:%d" % port}
        # With Referrer-Policy: no-referrer, browsers may send Origin: null.
        if origin and origin != "null" and origin not in allowed:
            self.send_bytes(b"ChatGPT (OpenAI) viewer: Forbidden", "text/plain", 403)
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            length = -1
        if length < 0 or length > 4096:
            self.page("Setting not saved", '<div class="problem">The name setting was not saved: invalid request size.</div>', 400)
            return
        data = parse_qs(self.rfile.read(length).decode("utf-8", "replace"), keep_blank_values=True)
        name = data.get("person_name", [""])[0]
        name = "".join(ch for ch in name if not unicodedata.category(ch).startswith("C")).strip()[:120]
        import time
        saved_ns = time.time_ns()
        stamp = datetime.datetime.now(TZ).strftime("%Y-%m-%d-%H%M%S")
        folder = Path(self.server.folder)
        setting = folder / ("person-name-setting-%s-%d.json" % (stamp, saved_ns))
        setting.write_text(json.dumps({"ai": AI_NAME, "person_name": name, "saved_ns": saved_ns}, ensure_ascii=False),
                           encoding="utf-8")
        self.server.person_name = name
        self.send_bytes(b"", status=303, extra={"Location": self.url()})

    def record(self, db, q):
        nid = number(q, "id")
        n = db.execute("SELECT * FROM nodes WHERE id=?", (nid,)).fetchone()
        if not n:
            return self.page("Not found", "<h1>Record not found</h1>", 404)
        data = zlib.decompress(n["raw"])
        obj = json.loads(data.decode("utf-8", "surrogatepass"))
        pretty = clean(json.dumps(obj, ensure_ascii=False, indent=2))
        if q.get("download", [""])[0] == "1":
            return self.send_bytes(pretty.encode(), "application/json",
                                   extra={"Content-Disposition": 'attachment; filename="turn-record-%d.json"' % nid})
        total = len(pretty)
        page = number(q, "page")
        size = 20000
        nav, pages = self.pager(page, total, size, "record", id=nid)
        page = min(page, pages)
        nav, pages = self.pager(page, total, size, "record", id=nid)
        p = db.execute("SELECT id FROM pieces WHERE node=? ORDER BY part LIMIT 1", (nid,)).fetchone()
        href = self.url("conversation", id=n["conv"], mode="every", piece=p[0]) + "#p%d" % p[0]
        record_label, record_model, _ = self.node_label(db, nid)
        body = "<h1>Complete original record</h1><p><strong>%s</strong>%s</p><p>All fields of this saved node, including metadata, parent and branches. " % (
            E(record_label), E(" | Model: " + record_model) if record_model else "")
        body += 'The unchanged conversation is in its original JSON file.</p><nav><a href="%s">Back to turn</a>%s</nav>' % (
            E(href), self.a("Download this complete record", "record", id=nid, download=1))
        body += nav + '<pre class="text">' + E(pretty[(page - 1) * size:page * size]) + "</pre>" + nav
        self.page("Original record", body)

    def file(self, db, q):
        fid = number(q, "id")
        f = db.execute("SELECT * FROM files WHERE id=?", (fid,)).fetchone()
        if not f or not f["path"]:
            return self.page("Not found", "<h1>File not saved</h1>", 404)
        root = db.execute("SELECT value FROM meta WHERE key='root'").fetchone()[0]
        path = os.path.join(root, f["path"])
        if not inside(root, path) or not os.path.isfile(path):
            return self.page("Not found", "<h1>File is no longer available</h1>", 404)
        if f["expected_sha"] and sha256_file(path) != f["expected_sha"]:
            if q.get("allow_changed", [""])[0] != "1":
                return self.page("File changed", '<h1>This file has changed</h1><div class="problem">Its checksum differs from the archive manifest.</div><p>%s</p>' %
                                 self.a("Download the current file as a download", "file", id=fid, allow_changed=1), 409)
        mime = mimetypes.guess_type(path)[0] or "application/octet-stream"
        inline = mime in ("image/png", "image/jpeg", "image/gif", "image/webp",
                          "audio/mpeg", "audio/wav", "audio/x-wav", "audio/ogg")
        if q.get("allow_changed", [""])[0] == "1":
            inline = False
        from urllib.parse import quote
        disposition = "%s; filename*=UTF-8''%s" % ("inline" if inline else "attachment",
                                                   quote(os.path.basename(path), safe=""))
        with open(path, "rb") as fh:
            self.send_response(200)
            self.send_header("Content-Type", mime if inline else "application/octet-stream")
            self.send_header("Content-Length", str(os.fstat(fh.fileno()).st_size))
            self.send_header("Content-Disposition", disposition)
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Security-Policy", "sandbox; default-src 'none'")
            self.end_headers()
            while True:
                chunk = fh.read(1 << 16)
                if not chunk:
                    break
                self.wfile.write(chunk)


class Server(ThreadingHTTPServer):
    daemon_threads = True


def source_fingerprint(source):
    """Fingerprint everything that affects the reading index."""
    h = hashlib.sha256()

    def add(value):
        b = json.dumps(value, ensure_ascii=True, sort_keys=True).encode("utf-8")
        h.update(len(b).to_bytes(8, "big"))
        h.update(b)

    def content(path, root):
        rel = str(path.relative_to(root)) if source.is_dir() else path.name
        try:
            if not inside(root, path):
                add([rel, "outside", os.path.realpath(path)])
            elif path.is_file():
                add([rel, "content", sha256_file(path)])
            else:
                add([rel, "not a file"])
        except OSError as e:
            add([rel, "error", type(e).__name__, e.errno])

    add({"source": str(source), "viewer": sha256_file(Path(__file__).resolve()),
         "timezone": str(TZ), "sqlite": sqlite3.sqlite_version})
    if source.is_file():
        content(source, source.parent)
    elif source.is_dir():
        for path in sorted((source / "conversations").glob("*.json")):
            add("conversation")
            content(path, source)
        for path in sorted(source.glob("manifest-*.tsv")):
            add("manifest")
            content(path, source)
        if (source / "index").is_dir():
            idx = sorted(p for p in (source / "index").glob("chatgpt-index-*.tsv")
                         if "failures" not in p.name)
            if idx:
                add("index")
                content(idx[-1], source)
        files = source / "files"
        if files.is_dir():
            add(["files", os.path.realpath(files)])
            for folder in sorted(files.iterdir()):
                try:
                    if folder.is_dir() and inside(source, folder):
                        add(["folder", folder.name, os.path.realpath(folder)])
                        for path in sorted(folder.iterdir()):
                            if path.is_file() and inside(source, path):
                                add(["file", path.name, os.path.realpath(path)])
                except OSError as e:
                    add(["file folder error", folder.name, type(e).__name__, e.errno])
    else:
        raise ValueError("Not found: " + str(source))
    return h.hexdigest()


def find_reusable_index(parent, fingerprint):
    candidates = []
    for folder in parent.glob("ChatGPT-viewer-*"):
        if folder.is_symlink() or not folder.is_dir() or not inside(parent, folder):
            continue
        cache = folder / "viewer-cache.json"
        if cache.is_file() and not cache.is_symlink():
            try:
                d = json.loads(cache.read_text(encoding="utf-8"))
                if d.get("fingerprint") != fingerprint:
                    continue
                name = d["database"]
                if not isinstance(name, str) or Path(name).name != name:
                    continue
                dbpath = folder / name
                if dbpath.is_symlink() or not dbpath.is_file():
                    continue
                st = dbpath.stat()
                if [st.st_size, st.st_mtime_ns] != d["database_state"]:
                    continue
                uri = dbpath.resolve().as_uri() + "?mode=ro"
                db = sqlite3.connect(uri, uri=True)
                try:
                    if db.execute("PRAGMA quick_check").fetchone()[0] != "ok":
                        continue
                finally:
                    db.close()
                if not isinstance(d["counts"], dict) or not isinstance(d["notices"], list):
                    continue
                candidates.append((d.get("created_ns", 0), dbpath, d["counts"], d["notices"]))
            except (OSError, ValueError, KeyError, TypeError, AttributeError, sqlite3.Error):
                continue
    if not candidates:
        return None
    candidates.sort(key=lambda x: x[0], reverse=True)
    return candidates[0][1:]


def main():
    ap = argparse.ArgumentParser(description="ChatGPT (OpenAI): read saved conversations offline, in small pages.")
    ap.add_argument("archive", help="ChatGPT-archive folder, or one saved conversation JSON file")
    ap.add_argument("--port", type=int, default=8765, help="port for this computer only (default 8765)")
    ap.add_argument("--index-only", action="store_true", help="build the reading index without starting the viewer")
    ap.add_argument("--no-browser", action="store_true", help="do not open the viewer in the browser automatically")
    ap.add_argument("--rebuild", action="store_true", help="build a new reading index even if a previous one is unchanged")
    ap.add_argument("--person-name", default=None, metavar="NAME",
                    help="name of the person in these conversations (default: saved setting, account name in the data, or Person)")
    args = ap.parse_args()
    os.umask(0o077)
    source = Path(os.path.abspath(os.path.expanduser(args.archive)))
    stamp = datetime.datetime.now(TZ).strftime("%Y-%m-%d-%H%M%S")
    if source.is_dir():
        parent = source
    elif source.is_file():
        parent = source.parent
    else:
        parent = Path.cwd()
    folder = parent / ("ChatGPT-viewer-" + stamp)
    suffix = 1
    while folder.exists():
        suffix += 1
        folder = parent / ("ChatGPT-viewer-%s-%d" % (stamp, suffix))
    folder.mkdir()
    report = folder / ("viewer-report-" + stamp + ".txt")
    dbpath = folder / ("conversation-index-" + stamp + ".sqlite")
    lines = ["# " + HOME_TITLE, "source\t" + str(source),
             "index\t" + str(dbpath)]
    notices = []
    server = None
    try:
        before = source_fingerprint(source) if source.exists() else None
        reused = None
        if before is not None and not args.rebuild:
            reused = find_reusable_index(parent, before)
        if reused:
            dbpath, counts, notices = reused
            dbpath = Path(dbpath)
            notices = list(notices)
            lines[2] = "index\t" + str(dbpath)
            lines.append("index status\tReused the previous reading index; saved conversations and archive records are unchanged.")
        else:
            counts = build(source, dbpath, notices)
            lines[2] = "index\t" + str(dbpath)
            lines.append("index status\tBuilt a new reading index.")
            try:
                after = source_fingerprint(source)
                if before == after:
                    st = dbpath.stat()
                    cache = {
                        "fingerprint": before,
                        "database": dbpath.name,
                        "database_state": [st.st_size, st.st_mtime_ns],
                        "counts": counts,
                        "notices": notices,
                        "created_ns": __import__("time").time_ns(),
                    }
                    temp = folder / "viewer-cache.tmp"
                    temp.write_text(json.dumps(cache, ensure_ascii=False), encoding="utf-8")
                    os.replace(temp, folder / "viewer-cache.json")
                else:
                    lines.append("The archive changed while indexing. Start the viewer again to index the latest files.")
            except OSError as e:
                lines.append("Could not record this index for reuse: " + str(e))
        person_name = args.person_name if args.person_name is not None else latest_person_setting(parent)
        person_name = "".join(ch for ch in person_name if not unicodedata.category(ch).startswith("C")).strip()[:120]
        lines.insert(1, "viewer version\t" + VIEWER_VERSION)
        lines.append("person name setting\t" + (person_name or "Use the account name in each conversation, or Person if none is saved."))
        for k, v in counts.items():
            lines.append("%s\t%s" % (k, v))
        lines.append("")
        lines.append("## ChatGPT (OpenAI) conversation counts, including all branches")
        report_db = sqlite3.connect(Path(dbpath).resolve().as_uri() + "?mode=ro", uri=True)
        try:
            for title, cid, stored, raw_counts in report_db.execute(
                    """SELECT c.title,c.cid,i.person,i.counts FROM conversations c
                       JOIN conversation_info i ON i.conv=c.id ORDER BY c.id"""):
                lines.append("%s\t%s\t%s" % (
                    " ".join(clean(title).splitlines()), cid,
                    " | ".join(count_lines(json.loads(raw_counts), person_name or stored or "Person"))))
        finally:
            report_db.close()
        lines.append("")
        lines.append("## Notices")
        lines.extend(notices or ["none"])
        lines.append("")
        if not args.index_only:
            try:
                server = Server(("127.0.0.1", args.port), Handler)
            except OSError:
                server = Server(("127.0.0.1", 0), Handler)
            server.token = secrets.token_urlsafe(18)
            server.person_name = person_name
            server.folder = str(folder)
            server.dbpath = str(dbpath)
            server.report = str(report)
            server.error_log = str(folder / ("viewer-errors-" + stamp + ".txt"))
            server.problem_count = len(notices)
            address = "http://127.0.0.1:%d/%s/" % (server.server_address[1], server.token)
            lines.extend([
                "## Open the viewer",
                "Copy this address into your browser on this computer:",
                address,
                "",
                "Keep this program running while reading. Press Ctrl+C in its terminal to stop it.",
                "The viewer works offline and does not publish or change your conversations.",
            ])
            # A small opening page avoids having to copy the address.
            opener = folder / ("open-viewer-" + stamp + ".html")
            opener.write_text(
                '<!doctype html><html lang="en"><head><meta charset="utf-8">'
                '<meta http-equiv="refresh" content="0;url=%s"><title>ChatGPT (OpenAI) conversations saved on this computer</title></head>'
                '<body style="color:#111;background:#fff;font:20px sans-serif">'
                '<h1>ChatGPT (OpenAI) conversations saved on this computer</h1><p><a href="%s">Open the ChatGPT (OpenAI) archive viewer</a></p>'
                '<p>The viewer program must still be running.</p></body></html>' % (E(address), E(address)),
                encoding="utf-8")
            lines.append("Or open this file in your browser: " + str(opener))
        report.write_text("\n".join(lines) + "\n", encoding="utf-8")
    except Exception:
        notices.append(traceback.format_exc())
        lines.extend(["", "## Error", traceback.format_exc()])
        report.write_text("\n".join(lines) + "\n", encoding="utf-8")
        print(report)
        if server:
            server.server_close()
        return 1
    print(report, flush=True)
    if server:
        if not args.no_browser:
            import threading
            import webbrowser
            threading.Timer(0.5, webbrowser.open, [address]).start()
            print("The viewer opens in your browser. Keep this terminal open; Ctrl+C stops it.", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
        finally:
            server.server_close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
