#!/usr/bin/env python3
"""Offline viewer for conversations saved by ChatGPT Conversation Archiver.

Version 0.1.1, December 31, 2026. SPDX-License-Identifier: MIT.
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
    asset pointers, and sandbox links in assistant messages that have no file id."""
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
 parts INTEGER, text TEXT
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
        "messages": db.execute("SELECT coalesce(sum(messages),0) FROM conversations").fetchone()[0],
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

    node_pieces = {}
    for seq, nid in enumerate(order):
        n = mapping[nid]
        m = n.get("message")
        if m:
            role = clean((m.get("author") or {}).get("role") or "unknown")
            ct = m.get("content") or {}
            kind = clean(ct.get("content_type") or "") if isinstance(ct, dict) else ""
            labels = []
            if (m.get("metadata") or {}).get("is_visually_hidden_from_conversation"):
                labels.append("Hidden in ChatGPT")
            recipient = m.get("recipient")
            if recipient and recipient != "all":
                labels.append("Sent to " + clean(recipient))
            if len(children.get(nid, [])) > 1:
                labels.append("Branches into %d paths" % len(children[nid]))
            text = message_text(m)
        else:
            role, kind, labels, text = "", "", ["Empty node (no message)"], ""

        raw = zlib.compress(dump(n).encode("utf-8", "surrogatepass"))
        cur = db.execute(
            "INSERT INTO nodes(conv,node_id,role,kind,time,label,parent,main,raw) VALUES (?,?,?,?,?,?,?,?,?)",
            (ci, nid, role, kind, fmt_time(m.get("create_time")) if m else "",
             "; ".join(labels), clean(n.get("parent") or ""), int(bool(m and is_main(m))), raw))
        node_db = cur.lastrowid
        chunks = [text[i:i + PIECE_CHARS] for i in range(0, len(text), PIECE_CHARS)] or [""]
        ids = []
        for j, chunk in enumerate(chunks):
            c = db.execute("INSERT INTO pieces(conv,node,part,parts,text) VALUES (?,?,?,?,?)",
                           (ci, node_db, j + 1, len(chunks), chunk))
            ids.append(c.lastrowid)
        node_pieces[nid] = ids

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

    # Keep every saved attachment reachable, even if no message identifies it.
    for p in present:
        if p not in referenced:
            r = str((fdir / p).relative_to(root))
            db.execute("INSERT INTO files(conv,node,fid,name,path,expected_sha) VALUES (?,NULL,?,?,?,?)",
                       (ci, "", p, r, manifests.get(r, {}).get("sha256", "")))

    missing_files = db.execute(
        "SELECT count(DISTINCT fid) FROM files WHERE conv=? AND path IS NULL", (ci,)).fetchone()[0]
    totals["missing_attachment_references"] += missing_files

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


CSS = """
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
    server_version = "ChatGPTArchiveViewer/0.1"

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
        doc = (
            '<!doctype html><html lang="en"><head><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width,initial-scale=1">'
            '<title>%s</title><style>%s</style></head><body><main>'
            '<nav><a href="%s">All saved conversations</a></nav>'
            '<form action="%s" method="get"><label for="q">Search all saved messages, including hidden messages and other branches</label><br>'
            '<input id="q" type="search" name="q" value="%s"> <button type="submit">Search</button></form>'
            '%s</main></body></html>'
        ) % (E(title), CSS, E(home), E(search), E(getattr(self, "query_text", "")), body)
        self.send_bytes(doc.encode("utf-8"), status=status)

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
            self.send_bytes(b"Forbidden", "text/plain", 403)
            return
        u = urlparse(self.path)
        prefix = "/" + self.server.token + "/"
        if not u.path.startswith(prefix):
            self.send_bytes(b"Not found", "text/plain", 404)
            return
        route = u.path[len(prefix):]
        q = parse_qs(u.query)
        self.query_text = q.get("q", [""])[0].strip() if route == "search" else ""
        uri = Path(self.server.dbpath).resolve().as_uri() + "?mode=ro"
        db = sqlite3.connect(uri, uri=True)
        db.row_factory = sqlite3.Row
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
        body = "<h1>Saved ChatGPT conversations</h1>"
        body += '<p class="meta">Read from %s on %s. This copy reflects the files at that time.</p>' % (
            E(meta["source"]), E(meta["built"]))
        problems = self.server.problem_count
        if problems:
            body += '<div class="problem">The indexing report contains %d notices or problems. See <code>%s</code>.</div>' % (
                problems, E(self.server.report))
        opts = "".join('<option value="%s"%s>%s</option>' % (v, " selected" if order == v else "", label)
                       for v, label in [("updated", "Most recently updated"), ("title", "Title"),
                                        ("size", "Most messages")])
        body += ('<form action="%s"><label>Find a conversation by title <input type="search" name="title" value="%s"></label> '
                 '<label>Sort by <select name="sort">%s</select></label> <button>Show</button></form>' %
                 (E(self.url()), E(title), opts))
        body += "<p>%d conversations</p>" % total + nav + '<ul class="list">'
        for r in rows:
            body += '<li class="item"><h2>%s</h2><div class="meta">Updated %s. %d conversation messages, %d other messages.</div></li>' % (
                self.a(r["title"], "conversation", id=r["id"]), E(r["updated_text"]),
                r["main_messages"], r["other_messages"])
        body += "</ul>" + nav
        self.page("Saved ChatGPT conversations", body)

    def branch_query(self, ci, branch, mode):
        sql = """FROM ordering o JOIN pieces p ON p.id=o.piece JOIN nodes n ON n.id=p.node
                 WHERE o.conv=? AND o.branch=?"""
        args = [ci, branch]
        if mode == "read":
            sql += " AND n.main=1"
        elif mode == "full":
            sql += " AND n.role<>''"
        return sql, args

    def conversation(self, db, q):
        ci = number(q, "id")
        c = db.execute("SELECT * FROM conversations WHERE id=?", (ci,)).fetchone()
        if not c:
            return self.page("Not found", "<h1>Conversation not found</h1>", 404)
        mode = q.get("mode", ["read"])[0]
        if mode not in ("read", "full", "every"):
            mode = "read"
        try:
            branch = int(q.get("branch", ["0"])[0])
        except ValueError:
            branch = 0
        if not db.execute("SELECT 1 FROM branches WHERE conv=? AND branch=?", (ci, branch)).fetchone():
            branch = 0
        if mode == "every":
            branch = -1
        sql, args = self.branch_query(ci, branch, mode)
        total = db.execute("SELECT count(*) " + sql, args).fetchone()[0]
        page = number(q, "page")
        target = q.get("piece", [""])[0]
        if target.isdigit():
            t = db.execute("SELECT o.pos " + sql + " AND p.id=?", args + [int(target)]).fetchone()
            if t:
                before = db.execute("SELECT count(*) " + sql + " AND o.pos<?", args + [t[0]]).fetchone()[0]
                page = before // PAGE_PIECES + 1
        params = dict(id=ci, mode=mode, branch=str(branch) if branch != -1 else None)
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
        body += '<p class="meta">Conversation %s<br>%sOriginal file: %s<br>SHA-256: %s<br>%s</p>' % (
            E(c["cid"]), E(" ".join(dates)) + "<br>" if dates else "", E(c["source"]), E(c["sha256"]), E(c["integrity"]))
        file_count = db.execute("SELECT count(*) FROM files WHERE conv=?", (ci,)).fetchone()[0]
        body += "<nav>%s%s%s%s</nav>" % (
            self.a("Read conversation", "conversation", id=ci, mode="read", branch=str(max(branch, 0)) if branch > 0 else None),
            self.a("Include tools, reasoning and hidden messages", "conversation", id=ci, mode="full",
                   branch=str(branch) if branch > 0 else None),
            self.a("Every saved record and branch", "conversation", id=ci, mode="every"),
            self.a("Files (%d references)" % file_count, "files", id=ci))
        labels = {"read": "Reading the messages between you and ChatGPT.",
                  "full": "Reading all messages on this branch, including tools, reasoning and hidden messages.",
                  "every": "Reading every saved record, including other branches and empty nodes."}
        body += "<p><strong>%s</strong> Text is shown as saved.</p>" % E(labels[mode])

        branch_count = db.execute("SELECT count(*) FROM branches WHERE conv=?", (ci,)).fetchone()[0]
        if branch_count > 1 and mode != "every":
            # Limit the number of branch choices on a page.
            bp = number(q, "bp")
            branches = db.execute("SELECT * FROM branches WHERE conv=? ORDER BY branch LIMIT 50 OFFSET ?",
                                  (ci, (bp - 1) * 50)).fetchall()
            if branch not in [b["branch"] for b in branches]:
                branches += db.execute("SELECT * FROM branches WHERE conv=? AND branch=?", (ci, branch)).fetchall()
            opts = "".join('<option value="%d"%s>%s</option>' %
                           (b["branch"], " selected" if b["branch"] == branch else "", E(b["title"]))
                           for b in branches)
            body += ('<form action="%s"><input type="hidden" name="id" value="%d">'
                     '<input type="hidden" name="mode" value="%s"><label>Branch <select name="branch">%s</select></label> '
                     '<button>Open branch</button></form>' % (E(self.url("conversation")), ci, E(mode), opts))
            if branch_count > 50:
                body += '<nav>'
                if bp > 1:
                    body += self.a("Previous branches", "conversation", id=ci, mode=mode, branch=str(branch), bp=bp - 1)
                if bp * 50 < branch_count:
                    body += self.a("More branches", "conversation", id=ci, mode=mode, branch=str(branch), bp=bp + 1)
                body += '</nav>'

        body += nav
        rows = db.execute("SELECT p.*, n.node_id,n.role,n.kind,n.time,n.label " + sql +
                          " ORDER BY o.pos LIMIT ? OFFSET ?", args + [PAGE_PIECES, (page - 1) * PAGE_PIECES]).fetchall()
        if not rows:
            body += "<p>There are no messages in this view. Choose another view above.</p>"
        for r in rows:
            role = {"user": "You", "assistant": "ChatGPT", "tool": "Tool", "system": "System"}.get(r["role"], r["role"] or "Empty node")
            heading = role
            if r["parts"] > 1:
                heading += " (part %d of %d)" % (r["part"], r["parts"])
            body += '<article id="p%d" class="%s"><h2>%s</h2>' % (r["id"], E(r["role"]), E(heading))
            details = [x for x in (r["time"], r["kind"], r["label"]) if x]
            body += '<div class="meta">%s &nbsp; %s</div>' % (
                E(" | ".join(details)), self.a("Complete original record", "record", id=r["node"]))
            body += '<div class="text content">%s</div>' % linkify(r["text"])
            if r["part"] == r["parts"]:
                files = db.execute("SELECT * FROM files WHERE node=? ORDER BY id", (r["node"],)).fetchall()
                if files:
                    body += "<div><strong>Files</strong><ul>" + "".join(
                        "<li>" + self.file_html(f, True) + "</li>" for f in files) + "</ul></div>"
            body += "</article>"
        body += nav
        if pages > 1:
            body += ('<form action="%s"><input type="hidden" name="id" value="%d">'
                     '<input type="hidden" name="mode" value="%s"><input type="hidden" name="branch" value="%d">'
                     '<label>Go to page <input type="text" inputmode="numeric" name="page" size="5" value="%d"></label> '
                     '<button>Go</button></form>' % (E(self.url("conversation")), ci, E(mode), branch, page))
        self.page(c["title"], body)

    def file_html(self, f, preview=False):
        if not f["path"]:
            return "<strong>Not saved:</strong> %s <code>%s</code>" % (E(f["name"]), E(f["fid"]))
        s = self.a(f["name"], "file", id=f["id"])
        mime = mimetypes.guess_type(f["path"])[0] or ""
        if preview and mime in ("image/png", "image/jpeg", "image/gif", "image/webp"):
            s += '<img loading="lazy" src="%s" alt="%s">' % (E(self.url("file", id=f["id"])), E(f["name"]))
        elif preview and mime.startswith(("audio/mpeg", "audio/wav", "audio/x-wav", "audio/ogg")):
            s += '<audio controls preload="none" src="%s"></audio>' % E(self.url("file", id=f["id"]))
        return s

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
        body = "<h1>Files for %s</h1><p>%s</p>" % (E(c["title"]), self.a("Back to conversation", "conversation", id=ci))
        body += nav + '<ul class="list">'
        for f in rows:
            body += '<li class="item">' + self.file_html(f, True)
            if f["node"]:
                p = db.execute("SELECT id FROM pieces WHERE node=? ORDER BY part LIMIT 1", (f["node"],)).fetchone()
                if p:
                    href = self.url("conversation", id=ci, mode="every", piece=p[0]) + "#p%d" % p[0]
                    body += '<div><a href="%s">Open the message</a></div>' % E(href)
            else:
                body += "<div>Saved file not linked to a particular message.</div>"
            body += "</li>"
        body += "</ul>" + nav
        self.page("Files for " + c["title"], body)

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

        # Rare case: a phrase crosses the boundary between two pieces of one long message.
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

        body = "<h1>Search results</h1><p>%d matching message parts for <strong>%s</strong>.</p>" % (grand, E(text))
        if cross_count > 100:
            body += '<div class="problem">Only the first 100 matches crossing a message-part boundary are included.</div>'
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
            href = self.url("conversation", id=r["conv"], mode="every", piece=r["id"]) + "#p%d" % r["id"]
            body += '<li class="item"><h2><a href="%s">%s</a></h2><div class="meta">%s</div><div class="text">%s</div></li>' % (
                E(href), E(r["title"]), E(" | ".join(x for x in (r["role"], r["label"]) if x)), E(snippet))
        body += "</ul>" + nav
        self.page("Search results", body)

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
                                   extra={"Content-Disposition": 'attachment; filename="message-record-%d.json"' % nid})
        total = len(pretty)
        page = number(q, "page")
        size = 20000
        nav, pages = self.pager(page, total, size, "record", id=nid)
        page = min(page, pages)
        nav, pages = self.pager(page, total, size, "record", id=nid)
        p = db.execute("SELECT id FROM pieces WHERE node=? ORDER BY part LIMIT 1", (nid,)).fetchone()
        href = self.url("conversation", id=n["conv"], mode="every", piece=p[0]) + "#p%d" % p[0]
        body = "<h1>Complete original record</h1><p>All fields of this saved node, including metadata, parent and branches. "
        body += 'The unchanged conversation is in its original JSON file.</p><nav><a href="%s">Back to message</a>%s</nav>' % (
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
    ap = argparse.ArgumentParser(description="Read saved ChatGPT conversations offline, in small pages.")
    ap.add_argument("archive", help="ChatGPT-archive folder, or one saved conversation JSON file")
    ap.add_argument("--port", type=int, default=8765, help="port for this computer only (default 8765)")
    ap.add_argument("--index-only", action="store_true", help="build the reading index without starting the viewer")
    ap.add_argument("--rebuild", action="store_true", help="build a new reading index even if a previous one is unchanged")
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
    lines = ["# ChatGPT archive viewer", "source\t" + str(source),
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
        for k, v in counts.items():
            lines.append("%s\t%s" % (k, v))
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
                '<meta http-equiv="refresh" content="0;url=%s"><title>Open ChatGPT archive viewer</title></head>'
                '<body style="color:#111;background:#fff;font:20px sans-serif">'
                '<p><a href="%s">Open the ChatGPT archive viewer</a></p>'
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
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
        finally:
            server.server_close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
