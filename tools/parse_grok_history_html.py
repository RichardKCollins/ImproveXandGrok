#!/usr/bin/env python3
"""
parse_grok_history_html.py — Standalone, zero-dependency parser for saved
https://grok.com/history HTML snapshots (handles files of any size on Ubuntu/Linux).

License: MIT (Richard Collins / The Internet Foundation)
Uses Python 3 standard library only — no pip packages or AI calls required.

Usage:
  python3 parse_grok_history_html.py "Grok Chat History.html"
  python3 parse_grok_history_html.py "Grok Chat History.html" -o history.csv
  python3 parse_grok_history_html.py "Grok Chat History.html" --tsv -o history.tsv
  python3 parse_grok_history_html.py "Grok Chat History.html" --snapshot-date 2026-12-17
"""

import argparse
import csv
import datetime as dt
import html
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

MONTHS = {
    "jan": 1, "feb": 2, "mar": 3, "apr": 4, "may": 5, "jun": 6,
    "jul": 7, "aug": 8, "sep": 9, "oct": 10, "nov": 11, "dec": 12,
}

UUID_RE = re.compile(r"/c/([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})")
REL_AGE_RE = re.compile(r"^(\d+)\s*([mhdw])$", re.IGNORECASE)
MON_DAY_RE = re.compile(r"^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2})(?:,\s*(\d{4}))?$", re.IGNORECASE)


class HistoryLinkExtractor(HTMLParser):
    """Extract every <a href='.../c/<uuid>'> element and its visible text chunks."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.records = []
        self._in_link = False
        self._depth = 0
        self._href = ""
        self._chunks = []

    def handle_starttag(self, tag, attrs):
        if not self._in_link and tag == "a":
            href = dict(attrs).get("href", "")
            if UUID_RE.search(href):
                self._in_link = True
                self._depth = 1
                self._href = href
                self._chunks = []
                return
        if self._in_link:
            self._depth += 1

    def handle_endtag(self, tag):
        if self._in_link:
            self._depth -= 1
            if self._depth <= 0:
                self.records.append((self._href, self._chunks))
                self._in_link = False
                self._href = ""
                self._chunks = []

    def handle_data(self, data):
        if self._in_link:
            text = " ".join(data.split())
            if text:
                self._chunks.append(text)


def classify_chunks(chunks):
    """Split link text chunks into (title, source_badge, displayed_date)."""
    source_badge = "Grok.com"
    displayed_date = ""
    title_parts = []

    for chunk in chunks:
        low = chunk.lower()
        if low == "from x":
            source_badge = "From X"
            continue
        if not displayed_date and (REL_AGE_RE.match(chunk) or MON_DAY_RE.match(chunk)):
            displayed_date = chunk
            continue
        title_parts.append(chunk)

    title = " ".join(title_parts).strip()
    return title, source_badge, displayed_date


def parse_rows(html_path: Path, snapshot_date: dt.date):
    raw_html = html_path.read_text(encoding="utf-8", errors="replace")
    parser = HistoryLinkExtractor()
    parser.feed(raw_html)

    seen_ids = set()
    rows = []

    current_year = snapshot_date.year
    prev_month = snapshot_date.month
    rollover_notes = []

    for href, chunks in parser.records:
        m = UUID_RE.search(href)
        if not m:
            continue
        conv_id = m.group(1).lower()
        if conv_id in seen_ids:
            continue
        seen_ids.add(conv_id)

        title, source_badge, disp = classify_chunks(chunks)
        platform = "X Grok" if source_badge == "From X" else "Grok.com"
        url = f"https://grok.com/c/{conv_id}"

        year = month = day = ""
        precision = "unknown"

        rm = REL_AGE_RE.match(disp) if disp else None
        mm = MON_DAY_RE.match(disp) if disp else None

        if rm:
            qty = int(rm.group(1))
            unit = rm.group(2).lower()
            if unit == "m":
                d = snapshot_date
                precision = "approx_from_minutes"
            elif unit == "h":
                d = (dt.datetime.combine(snapshot_date, dt.time(12, 0)) - dt.timedelta(hours=qty)).date()
                precision = "approx_from_hours"
            elif unit == "d":
                d = snapshot_date - dt.timedelta(days=qty)
                precision = "approx_from_days"
            else:
                d = snapshot_date - dt.timedelta(weeks=qty)
                precision = "approx_from_weeks"
            year, month, day = d.year, f"{d.month:02d}", f"{d.day:02d}"
            current_year = d.year
            prev_month = d.month
        elif mm:
            mon_num = MONTHS[mm.group(1).lower()]
            day_num = int(mm.group(2))
            explicit_year = mm.group(3)
            if explicit_year:
                current_year = int(explicit_year)
                precision = "day_only_explicit_year"
            else:
                if mon_num > prev_month + 1:
                    current_year -= 1
                    rollover_notes.append(f"row {len(rows) + 1} ({disp} -> {current_year})")
                precision = "day_only_year_inferred_from_order"
            prev_month = mon_num
            year, month, day = current_year, f"{mon_num:02d}", f"{day_num:02d}"

        rows.append({
            "row_order": len(rows) + 1,
            "platform": platform,
            "source_badge": source_badge,
            "year": year,
            "month": month,
            "day": day,
            "displayed_date": disp,
            "date_precision": precision,
            "title": html.unescape(title),
            "conversation_id": conv_id,
            "url": url,
        })

    return rows, rollover_notes


def write_output(rows, rollover_notes, html_path: Path, out_path: Path, snapshot_date: dt.date, use_tsv: bool):
    delim = "\t" if use_tsv else ","
    delim_desc = "tab (TSV)" if use_tsv else "comma (RFC 4180 CSV; double-quote escaping)"

    from_x = sum(1 for r in rows if r["source_badge"] == "From X")
    grok_only = len(rows) - from_x
    by_year = {}
    for r in rows:
        y = str(r["year"] or "unknown")
        by_year[y] = by_year.get(y, 0) + 1
    year_summary = ", ".join(f"{k}={v}" for k, v in sorted(by_year.items(), reverse=True))
    now_str = dt.datetime.now().strftime("%Y-%m-%d %H:%M")

    header_lines = [
        "# format: TIF-Delimited-Inventory-v0.1",
        f"# title: Parsed X Grok / Grok.com Conversation History from {html_path.name}",
        "# license: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)",
        f"# created: {now_str} local",
        f"# snapshot_date: {snapshot_date.isoformat()}",
        f"# source_file: {html_path.name} ({html_path.stat().st_size:,} bytes)",
        f"# row_count: {len(rows)} unique conversations ({year_summary})",
        f"# counts_by_badge: From X={from_x}, Grok.com={grok_only}",
        "# parser: parse_grok_history_html.py (Python 3 stdlib only; zero AI; deduplicated by conversation_id)",
        f"# year_rollovers: {', '.join(rollover_notes) if rollover_notes else 'none'}",
        "# encoding: UTF-8",
        f"# delimiter: {delim_desc}",
        "# field.1: row_order | integer | 1-based reverse-chronological order as displayed on grok.com/history",
        "# field.2: platform | string | X Grok (when 'From X' badge is shown) or Grok.com",
        "# field.3: source_badge | string | Badge displayed on grok.com/history ('From X' or 'Grok.com')",
        "# field.4: year | integer | Calendar year (explicit or inferred from reverse-chronological month rollover)",
        "# field.5: month | integer | Two-digit month (approximate when derived from relative h/d/w labels)",
        "# field.6: day | integer | Two-digit day (approximate when derived from relative h/d/w labels)",
        "# field.7: displayed_date | string | Exact raw date or relative-age label shown on grok.com/history",
        "# field.8: date_precision | string | day_only_explicit_year | day_only_year_inferred_from_order | approx_from_weeks | approx_from_days | approx_from_hours | approx_from_minutes | unknown",
        "# field.9: title | string | Conversation title as displayed on grok.com/history",
        "# field.10: conversation_id | string | Stable UUID from the grok.com/c/<uuid> URL",
        "# field.11: url | string | Direct URL to open the conversation on grok.com",
    ]

    fieldnames = [
        "row_order", "platform", "source_badge", "year", "month", "day",
        "displayed_date", "date_precision", "title", "conversation_id", "url",
    ]

    with out_path.open("w", encoding="utf-8", newline="") as f:
        for line in header_lines:
            f.write(line + "\n")
        writer = csv.DictWriter(f, fieldnames=fieldnames, delimiter=delim)
        writer.writeheader()
        writer.writerows(rows)


def main():
    ap = argparse.ArgumentParser(description="Parse a saved grok.com/history HTML file into open-format CSV or TSV.")
    ap.add_argument("html_file", help="Path to the saved grok.com/history HTML file")
    ap.add_argument("-o", "--output", help="Output CSV/TSV path (defaults to <input>.csv or <input>.tsv)")
    ap.add_argument("--tsv", action="store_true", help="Write tab-separated (.tsv) instead of comma-separated (.csv)")
    ap.add_argument("--snapshot-date", help="Date the HTML was saved, YYYY-MM-DD (defaults to file modified date)")
    args = ap.parse_args()

    html_path = Path(args.html_file)
    if not html_path.is_file():
        print(f"Error: file not found: {html_path}", file=sys.stderr)
        sys.exit(1)

    if args.snapshot_date:
        snapshot_date = dt.date.fromisoformat(args.snapshot_date)
    else:
        snapshot_date = dt.date.fromtimestamp(html_path.stat().st_mtime)

    ext = ".tsv" if args.tsv else ".csv"
    out_path = Path(args.output) if args.output else html_path.with_suffix(ext)

    rows, rollovers = parse_rows(html_path, snapshot_date)
    write_output(rows, rollovers, html_path, out_path, snapshot_date, args.tsv)
    print(f"Wrote {len(rows)} unique conversations to {out_path}")
    if rollovers:
        print(f"Year rollovers detected: {', '.join(rollovers)}")


if __name__ == "__main__":
    main()
