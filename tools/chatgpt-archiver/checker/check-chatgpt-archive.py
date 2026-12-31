#!/usr/bin/env python3
"""Check a ChatGPT-archive folder made by the ChatGPT Conversation Archiver.

Usage:
    python3 check-chatgpt-archive.py  ~/Downloads/ChatGPT-archive-2026-12-31

Offline, Python standard library only. Verifies sha256 hashes from every
manifest, counts conversations, turns, branches and attachments, lists
missing or failed items, and writes a dated report into the folder.
Prints only the report file name.
SPDX-License-Identifier: MIT
"""
import csv
import datetime
import hashlib
import json
import os
import re
import sys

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


def stats(conv):
    st = {"nodes": 0, "messages": 0, "user": 0, "assistant": 0, "tool": 0, "system": 0, "branch_points": 0}
    for node in (conv.get("mapping") or {}).values():
        st["nodes"] += 1
        if len(node.get("children") or []) > 1:
            st["branch_points"] += 1
        m = node.get("message")
        if not m:
            continue
        st["messages"] += 1
        r = (m.get("author") or {}).get("role")
        if r in st:
            st[r] += 1
    return st


def main(argv):
    if len(argv) != 2 or not os.path.isdir(argv[1]):
        sys.stderr.write("usage: python3 check-chatgpt-archive.py ARCHIVE_FOLDER\n")
        return 2
    root = os.path.abspath(argv[1])
    stamp = datetime.datetime.now().strftime("%Y-%m-%d-%H%M%S")
    out = []
    problems = []

    def p(line=""):
        out.append(line)

    p("# ChatGPT (OpenAI) conversations saved on this computer: archive check")
    p("folder\t" + root)
    p("checked_local\t" + datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"))
    p("")

    # index
    index_rows = []
    idx_dir = os.path.join(root, "index")
    idx_files = sorted(f for f in os.listdir(idx_dir) if f.startswith("chatgpt-index-") and f.endswith(".tsv") and "failures" not in f) if os.path.isdir(idx_dir) else []
    if idx_files:
        _, index_rows = read_tsv(os.path.join(idx_dir, idx_files[-1]))
        p("index_file\tindex/" + idx_files[-1])
    else:
        p("index_file\tnone found in index/")
    index_ids = {r.get("conversation_id") for r in index_rows}
    p("index_conversations\t%d" % len(index_ids))

    # manifests: latest record per relative path, and latest status per item
    manifests = sorted(f for f in os.listdir(root) if f.startswith("manifest-") and f.endswith(".tsv"))
    latest_by_path = {}
    item_status = {}
    manifest_rows = 0
    for mf in manifests:
        _, rows = read_tsv(os.path.join(root, mf))
        for r in rows:
            manifest_rows += 1
            key = (r.get("conversation_id", ""), r.get("item_id", ""), r.get("kind", ""))
            item_status[key] = r
            if r.get("relative_path"):
                latest_by_path[r["relative_path"]] = r
    p("manifest_files\t%d" % len(manifests))
    p("manifest_rows\t%d" % manifest_rows)

    ok = bad = missing = 0
    for rel, r in sorted(latest_by_path.items()):
        fp = os.path.join(root, rel)
        if not os.path.isfile(fp):
            missing += 1
            problems.append("missing\t" + rel)
            continue
        if r.get("sha256") and sha256_file(fp) != r["sha256"]:
            bad += 1
            problems.append("sha256 mismatch\t" + rel)
            continue
        if r.get("bytes") and str(os.path.getsize(fp)) != str(r["bytes"]):
            bad += 1
            problems.append("size mismatch\t" + rel)
            continue
        ok += 1
    p("manifest_paths_checked\t%d" % len(latest_by_path))
    p("manifest_paths_ok\t%d" % ok)
    p("manifest_paths_missing\t%d" % missing)
    p("manifest_paths_changed\t%d" % bad)

    failed_items = [r for r in item_status.values() if r.get("status") == "failed"]
    p("items_whose_latest_status_is_failed\t%d" % len(failed_items))

    # conversations on disk
    cdir = os.path.join(root, "conversations")
    conv_files = sorted(f for f in os.listdir(cdir) if f.endswith(".json")) if os.path.isdir(cdir) else []
    totals = {"nodes": 0, "messages": 0, "user": 0, "assistant": 0, "tool": 0, "system": 0, "branch_points": 0}
    conv_ids = set()
    refs_total = 0
    refs_saved = 0
    refs_missing = []
    per_conv = []
    unreadable = 0
    saved_files_on_disk = 0
    for cf in conv_files:
        fp = os.path.join(cdir, cf)
        try:
            with open(fp, encoding="utf-8") as f:
                conv = json.load(f)
        except Exception as e:
            unreadable += 1
            problems.append("unreadable JSON\tconversations/%s\t%s" % (cf, e))
            continue
        cid = conv.get("conversation_id") or conv.get("id") or ""
        if not cid:
            m = re.search(r"_([0-9a-f-]{36})\.json$", cf)
            cid = m.group(1) if m else cf
        conv_ids.add(cid)
        st = stats(conv)
        for k in totals:
            totals[k] += st[k]
        files, sb = extract_files(conv)
        keys = list(files.keys()) + list(sb.keys())
        refs_total += len(keys)
        got = 0
        fdir = os.path.join(root, "files", cid)
        present = os.listdir(fdir) if os.path.isdir(fdir) else []
        saved_files_on_disk += len(present)
        for k in keys:
            safe = re.sub(r'[\/\\:*?"<>|]', "_", k.replace("sandbox:", "sandbox_", 1) if k.startswith("sandbox:") else k)
            if any(name.startswith(safe + "_") for name in present):
                got += 1
            else:
                refs_missing.append((cid, k, files.get(k, {}).get("name", sb.get(k, ""))))
        refs_saved += got
        per_conv.append((cf, cid, st, len(keys), got))

    p("")
    p("conversation_files\t%d" % len(conv_files))
    p("conversation_files_unreadable\t%d" % unreadable)
    p("nodes_total\t%d" % totals["nodes"])
    p("turns_total\t%d" % totals["messages"])
    p("turns_user\t%d" % totals["user"])
    p("turns_assistant\t%d" % totals["assistant"])
    p("turns_tool\t%d" % totals["tool"])
    p("turns_system\t%d" % totals["system"])
    p("branch_points_total\t%d" % totals["branch_points"])
    p("files_referenced_by_conversations\t%d" % refs_total)
    p("files_referenced_and_present\t%d" % refs_saved)
    p("files_referenced_but_missing\t%d" % len(refs_missing))
    p("files_in_files_folders\t%d" % saved_files_on_disk)

    if index_ids:
        not_saved = sorted(i for i in index_ids if i not in conv_ids)
        extra = sorted(i for i in conv_ids if i not in index_ids)
        p("index_conversations_not_saved\t%d" % len(not_saved))
        p("saved_conversations_not_in_index\t%d" % len(extra))
    else:
        not_saved, extra = [], []

    failures = sorted(f for f in os.listdir(root) if f.startswith("failures-") and f.endswith(".tsv"))
    p("failure_logs\t%d" % len(failures))

    p("")
    p("## Problems")
    if not problems and not refs_missing and not not_saved and not failed_items:
        p("none")
    for x in problems:
        p(x)
    for cid, k, name in refs_missing:
        p("referenced file missing\t%s\t%s\t%s" % (cid, k, name))
    for i in not_saved:
        p("in index but not saved\t" + i)
    for r in failed_items:
        p("latest status failed\t%s\t%s\t%s" % (r.get("conversation_id", ""), r.get("item_id", ""), r.get("note", "")))

    p("")
    p("## Conversations")
    p("file\tconversation_id\tnodes\tturns\tuser\tassistant\ttool\tbranch_points\tfiles_referenced\tfiles_present")
    for cf, cid, st, nref, got in per_conv:
        p("\t".join(str(x) for x in [cf, cid, st["nodes"], st["messages"], st["user"], st["assistant"], st["tool"], st["branch_points"], nref, got]))

    report = os.path.join(root, "check-report-" + stamp + ".txt")
    with open(report, "w", encoding="utf-8") as f:
        f.write("\n".join(out) + "\n")
    print(report)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
