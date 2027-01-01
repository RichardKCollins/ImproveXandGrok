#!/usr/bin/env python3
"""X monthly report. Python 3.9+, standard library only.
Usage: python3 x_monthly_report.py <handle> <YYYY-MM>
Set X_BEARER_TOKEN to an X API v2 bearer token, or use --raw FILE.
SPDX-License-Identifier: MIT
Copyright (c) 2027 Richard Collins, The Internet Foundation
The full MIT license is at the end of this file.
"""
from __future__ import annotations

import argparse
import hashlib
import html
import io
import json
import os
import re
import statistics
import sys
import time
import urllib.error
import urllib.request
import webbrowser
import xml.etree.ElementTree as ET
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from gzip import GzipFile
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlencode, urljoin, urlsplit, urlunsplit, unquote
from zoneinfo import ZoneInfo

VERSION = "1.0.0"
API = "https://api.x.com/2"
FIELDS = "created_at,public_metrics,article,entities,referenced_tweets,note_tweet"
COLS = ["post_id", "created_at_ct", "type", "tags", "url", "title_or_excerpt",
        "impressions", "likes", "replies", "reposts", "quotes", "bookmarks",
        "url_link_clicks", "profile_clicks", "snapshot_at_ct"]
METRICS = ["impressions", "likes", "replies", "reposts", "quotes", "bookmarks"]
LABELS = {"impressions": "views", "likes": "likes", "replies": "replies",
          "reposts": "reposts", "quotes": "quotes", "bookmarks": "bookmarks"}
TYPES = [("article", "articles"), ("post", "original posts"), ("reply", "replies")]
TOPICS = {
    "topic_ai_conversations": r"\b(grok|grokbot|chatgpt|gpt|gemini|openai|claude|ai mode|\bais?\b)",
    "topic_languages": r"(bangla|bengali|language|wikipedia|dhaka|sounds?\b)",
    "topic_physics_gravity": r"(gravit|energy densit|galax|magnetic|reynolds|ising|voxel|quantum|universe)",
    "topic_internet_sharing": r"(internet|open shar|global open|sharing|lossless|archiv)",
    "topic_x_platform": r"(\bx\.com\b|\bon x\b|x article|\bx and grok\b|x workplace|xai)",
}
BT = chr(96)


class ReportError(Exception):
    pass


class HTTPFailure(ReportError):
    def __init__(self, status, detail="", retry_after=None):
        super().__init__(f"HTTP {status}" + (f": {detail}" if detail else ""))
        self.status = status
        self.detail = detail
        self.retry_after = retry_after


def status(message):
    print(message, flush=True)


def code(value):
    return BT + str(value) + BT


def clean(value):
    return re.sub(r"[\t\r\n\v\f]+", " ", str(value if value is not None else ""))


def private_safe(value):
    """Shorten device addresses in the readable report and table."""
    s = clean(value)

    def mac(m):
        return ":".join(re.split(r"[:-]", m.group(0))[:3]) + ":xx:xx:xx"

    s = re.sub(r"(?i)(?<![0-9a-f])(?:[0-9a-f]{2}[:-]){5}[0-9a-f]{2}(?![0-9a-f])", mac, s)
    return re.sub(r"(?i)\bwlx([0-9a-f]{6})[0-9a-f]{6}\b", r"wlx\1xxxxxx", s)


def md(value):
    s = re.sub(r"\s+", " ", private_safe(value)).strip()
    s = html.escape(s, quote=False)
    escaped = set("\\*_[]|#") | {BT}
    return "".join("\\" + c if c in escaped else c for c in s)


def safe_url(u):
    return str(u).replace(" ", "%20").replace("(", "%28").replace(")", "%29").replace("<", "%3C").replace(">", "%3E")


def num(n):
    if n is None:
        return "unavailable"
    if isinstance(n, float) and not n.is_integer():
        return f"{n:,.1f}"
    return f"{int(n):,}"


def parse_time(value):
    try:
        t = datetime.fromisoformat(str(value).replace("Z", "+00:00"))
    except ValueError as e:
        raise ReportError(f"Invalid date and time: {value}") from e
    if t.tzinfo is None:
        raise ReportError(f"Date and time has no time zone: {value}")
    return t


def utc_string(t):
    return t.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def bounds(month, tz):
    if not re.fullmatch(r"\d{4}-\d{2}", month):
        raise ReportError("Month must be YYYY-MM, for example 2026-12.")
    try:
        y, m = map(int, month.split("-"))
        start = datetime(y, m, 1, tzinfo=tz)
        end = datetime(y + (m == 12), 1 if m == 12 else m + 1, 1, tzinfo=tz)
    except ValueError as e:
        raise ReportError("Month must be a valid YYYY-MM.") from e
    return start, end


def previous_month(month):
    y, m = map(int, month.split("-"))
    return f"{y - (m == 1):04d}-{12 if m == 1 else m - 1:02d}"


class NoAPIRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        # Do not forward the X authorization header to another address.
        return None


API_OPENER = urllib.request.build_opener(NoAPIRedirect())


def request(url, token=None, limit=20_000_000):
    headers = {"User-Agent": f"x-monthly-report/{VERSION}", "Accept-Encoding": "gzip"}
    if token:
        headers["Authorization"] = "Bearer " + token
        headers["Accept"] = "application/json"
    req = urllib.request.Request(url, headers=headers)
    try:
        opener = API_OPENER.open if token else urllib.request.urlopen
        with opener(req, timeout=30) as response:
            body = response.read(limit + 1)
            if len(body) > limit:
                raise ReportError(f"Response is larger than {limit:,} bytes: {url}")
            if body[:2] == b"\x1f\x8b":
                with GzipFile(fileobj=io.BytesIO(body)) as z:
                    body = z.read(limit + 1)
                if len(body) > limit:
                    raise ReportError(f"Expanded response is too large: {url}")
            return body, response.headers.get_content_type(), response.headers.get_content_charset(), response.geturl()
    except urllib.error.HTTPError as e:
        detail = ""
        if token:
            try:
                body = e.read(20000)
                if body[:2] == b"\x1f\x8b":
                    with GzipFile(fileobj=io.BytesIO(body)) as z:
                        body = z.read(20000)
                obj = json.loads(body.decode("utf-8", "replace"))
                parts = [obj.get("title"), obj.get("detail")]
                for err in obj.get("errors") or []:
                    if isinstance(err, dict):
                        parts.append(err.get("message") or err.get("detail") or err.get("title"))
                detail = "; ".join(str(p) for p in parts if p).replace(token, "[removed]")
            except Exception:
                pass
        wait = None
        try:
            if e.headers.get("Retry-After"):
                wait = float(e.headers["Retry-After"])
            elif e.headers.get("x-rate-limit-reset"):
                wait = max(0, float(e.headers["x-rate-limit-reset"]) - time.time())
        except (ValueError, TypeError, AttributeError):
            pass
        raise HTTPFailure(e.code, detail, wait) from None


def api_get(path, params, token):
    url = API + path + (("?" + urlencode(params)) if params else "")
    for attempt in range(4):
        try:
            body, _, _, _ = request(url, token=token)
            obj = json.loads(body.decode("utf-8"))
            if not isinstance(obj, dict):
                raise ReportError("X returned a response that is not a JSON object.")
            return obj
        except HTTPFailure as e:
            if e.status not in (429, 500, 502, 503, 504) or attempt == 3:
                raise
            wait = max(1, e.retry_after if e.retry_after is not None else 2 ** (attempt + 1))
            if wait > 60:
                raise ReportError(
                    f"X returned HTTP {e.status}. Wait about {int(wait) + 1} seconds before trying again."
                ) from None
            status(f"X returned HTTP {e.status}. Waiting {int(wait) + 1} seconds before retry {attempt + 1} of 3.")
            time.sleep(wait)
        except (urllib.error.URLError, TimeoutError, OSError) as e:
            if attempt == 3:
                raise ReportError(f"Could not connect to X: {type(e).__name__}.") from None
            wait = 2 ** (attempt + 1)
            status(f"Connection to X failed. Waiting {wait} seconds before retry {attempt + 1} of 3.")
            time.sleep(wait)
        except (UnicodeDecodeError, json.JSONDecodeError):
            raise ReportError("X returned data that is not valid JSON.") from None
    raise ReportError("Could not read from X.")


def write_json(path, obj):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=2)
        f.write("\n")


def fetch(handle, month, tz, timezone_name, token, raw_path):
    start, end = bounds(month, tz)
    now = datetime.now(timezone.utc)
    if start.astimezone(timezone.utc) >= now - timedelta(seconds=30):
        raise ReportError("The requested month has not started, or started less than 30 seconds ago.")
    request_end = end.astimezone(timezone.utc)
    in_progress = request_end > now - timedelta(seconds=30)
    if in_progress:
        request_end = (now - timedelta(seconds=30)).replace(microsecond=0)

    status(f"Looking up @{handle} on X.")
    user_response = api_get("/users/by/username/" + handle, {}, token)
    user = user_response.get("data") or {}
    if not user.get("id"):
        raise ReportError(f"X did not find the account @{handle}.")
    canonical = user.get("username") or handle

    params = {
        "start_time": utc_string(start),
        "end_time": utc_string(request_end),
        "max_results": 100,
        "exclude": "retweets",
        "tweet.fields": FIELDS,
    }
    raw = {
        "format": "x-monthly-report-raw-1",
        "program_version": VERSION,
        "user": handle,
        "user_id": str(user["id"]),
        "month": month,
        "timezone": timezone_name,
        "fetched_at_utc": utc_string(now),
        "window_utc": [utc_string(start), utc_string(request_end)],
        "month_in_progress": in_progress,
        "excluded": ["retweets"],
        "user_response": user_response,
        "request_parameters": dict(params),
        "complete": False,
        "pages": [],
    }
    seen_tokens = set()
    count = 0
    try:
        while True:
            status(f"Fetching page {len(raw['pages']) + 1} from X; {count} items received so far.")
            try:
                page = api_get(f"/users/{user['id']}/tweets", params, token)
            except HTTPFailure as e:
                detail = e.detail.lower()
                relevant = any(k in detail for k in ("tweet.fields", "referenced_tweets", "note_tweet", "post.fields"))
                if e.status == 400 and "tweet.fields" in params and relevant and not raw["pages"]:
                    # X's newer documentation uses post.fields and note_post.
                    status("X rejected the older field names. Requesting the equivalent newer field names.")
                    params.pop("tweet.fields")
                    params["post.fields"] = "created_at,public_metrics,article,entities,note_post"
                    params["expansions"] = "referenced_posts,in_reply_to_user_id"
                    raw["request_parameters"] = dict(params)
                    page = api_get(f"/users/{user['id']}/tweets", params, token)
                else:
                    raise
            raw["pages"].append(page)
            if "data" not in page and "meta" not in page:
                raise ReportError("X returned an error instead of a timeline page.")
            if not isinstance(page.get("data", []), list):
                raise ReportError("X returned a timeline page in an unexpected format.")
            count += len(page.get("data") or [])
            if page.get("errors"):
                status(f"X reported {len(page['errors'])} errors on page {len(raw['pages'])}. The report will identify these errors.")
            next_token = (page.get("meta") or {}).get("next_token")
            if not next_token:
                break
            if next_token in seen_tokens:
                raise ReportError("X repeated a pagination token. Stopped to avoid an endless loop.")
            seen_tokens.add(next_token)
            params["pagination_token"] = next_token
        raw["complete"] = True
    except (ReportError, KeyboardInterrupt):
        raw["fetched_at_utc"] = utc_string(datetime.now(timezone.utc))
        write_json(raw_path, raw)
        status("Fetching stopped before all pages were received. The partial fetch was saved in:")
        status(raw_path.name)
        raise
    raw["fetched_at_utc"] = utc_string(datetime.now(timezone.utc))
    if canonical != handle:
        raw["user"] = handle
    write_json(raw_path, raw)
    return raw


def entity_urls(*objects):
    result = []
    for obj in objects:
        if isinstance(obj, dict):
            for u in (obj.get("entities") or {}).get("urls") or []:
                if isinstance(u, dict):
                    link = u.get("unwound_url") or u.get("expanded_url") or u.get("url")
                    if link and link not in result:
                        result.append(link)
    return result


def normalize(p):
    if "type" in p and "pm" in p:
        out = dict(p)
        if out["type"] not in dict(TYPES):
            raise ReportError(f"Saved item {p.get('id')} has an unknown type.")
        out.setdefault("title", "")
        out.setdefault("text", "")
        out.setdefault("urls", [])
        return out
    article = p.get("article") if isinstance(p.get("article"), dict) else {}
    article_title = p.get("article_title") or {}
    if isinstance(article_title, str):
        article_title = {"title": article_title}
    note = p.get("note_tweet") or p.get("note_post") or {}
    refs = p.get("referenced_tweets")
    if refs is None:
        refs = p.get("referenced_posts") or []
    kinds = {r.get("type") for r in refs if isinstance(r, dict)}
    if "retweeted" in kinds or "reposted" in kinds:
        kind = "repost"
    elif article or article_title:
        kind = "article"
    elif "replied_to" in kinds or p.get("in_reply_to_user_id"):
        kind = "reply"
    else:
        kind = "post"
    return {
        "id": str(p.get("id", "")),
        "created_at": p.get("created_at", ""),
        "type": kind,
        "quoted": "quoted" in kinds,
        "title": article.get("title") or article_title.get("title") or "",
        "text": note.get("text") or p.get("text") or "",
        "urls": entity_urls(p, note, article),
        "pm": p.get("public_metrics") or {},
    }


def saved_user(d):
    u = d.get("user") or d.get("username") or ""
    if isinstance(u, dict):
        u = u.get("username") or ""
    return str(u).lstrip("@")


def load_posts(d):
    pages = d.get("pages")
    if isinstance(pages, list):
        posts = []
        for page in pages:
            posts.extend(page.get("data") or [])
        return posts, len(pages)
    if isinstance(d.get("posts"), list):
        return d["posts"], int(pages or 0)
    raise ReportError("The saved JSON file is not a fetch made by this program or the earlier monthly review.")


def site_tag(site):
    host = (urlsplit(site).hostname or "").lower()
    return re.sub(r"[^a-z0-9]+", "_", host).strip("_")


def make_tags(p, site=None, match=None):
    txt = ((p.get("title") or "") + " " + (p.get("text") or "")).lower()
    tags = []
    if site and match:
        tags.append(("on_" if match["primary"] else "mentioned_on_") + site_tag(site))
    if p.get("quoted"):
        tags.append("quote")
    urls = p.get("urls") or []
    u = " ".join(urls).lower()
    if urls:
        tags.append("has_link")
    host = (urlsplit(site).hostname or "").lower() if site else ""
    if host and (host in u or host in txt):
        tags.append("link_" + re.sub(r"[^a-z0-9]+", "_", host).strip("_"))
    if "grok.com/share" in u or "x.com/i/grok" in u or "grok.com/share" in txt:
        tags.append("link_grok_share")
    if "chatgpt.com/share" in u or "chatgpt.com/share" in txt:
        tags.append("link_chatgpt_share")
    for k, rx in TOPICS.items():
        if re.search(rx, txt):
            tags.append(k)
    return ";".join(tags)


def metric(pm, *names):
    for name in names:
        value = pm.get(name)
        if value is not None:
            try:
                return int(value)
            except (ValueError, TypeError):
                raise ReportError(f"X returned a nonnumeric value for {name}.") from None
    return None


def normalize_text(s):
    return " ".join(re.findall(r"\w+", html.unescape(s or "").casefold()))


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links = []
        self.title = []
        self.h1 = []
        self.og = []
        self.original_ids = set()
        self.capture_title = False
        self.capture_h1 = 0
        self.anchor = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "title":
            self.capture_title = True
        elif tag == "h1":
            self.capture_h1 += 1
        elif tag == "meta" and (a.get("property") or a.get("name")) in ("og:title", "twitter:title"):
            self.og.append(a.get("content") or "")
        elif tag == "a" and a.get("href"):
            self.links.append(a["href"])
            self.anchor = {"href": a["href"], "class": (a.get("class") or "").lower(), "text": []}

    def handle_endtag(self, tag):
        if tag == "title":
            self.capture_title = False
        elif tag == "h1" and self.capture_h1:
            self.capture_h1 -= 1
        elif tag == "a" and self.anchor is not None:
            a = self.anchor
            label = " ".join(a["text"]).strip().lower()
            if ("original-link" in a["class"].split() or label.startswith("original")
                    or label.startswith("view original") or label.startswith("read original")):
                self.original_ids.update(re.findall(r"(?:x\.com|twitter\.com)/[^/\s]+/status(?:es)?/(\d+)", a["href"]))
            self.anchor = None

    def handle_data(self, data):
        if self.capture_title:
            self.title.append(data)
        if self.capture_h1:
            self.h1.append(data)
        if self.anchor is not None:
            self.anchor["text"].append(data)


def validate_site(site):
    p = urlsplit(site)
    if p.scheme not in ("http", "https") or not p.hostname or p.username or p.password:
        raise ReportError("--site must be an http or https website address, such as https://richardcollins.org.")
    if p.query or p.fragment:
        raise ReportError("--site must not contain a query or a fragment.")
    path = p.path or "/"
    if not path.endswith("/"):
        path += "/"
    return urlunsplit((p.scheme, p.netloc, path, "", ""))


def host_key(url):
    p = urlsplit(url)
    h = (p.hostname or "").lower()
    if h.startswith("www."):
        h = h[4:]
    return h, None if p.port in (80, 443) else p.port


class SiteReader:
    def __init__(self, site, articles):
        self.site = validate_site(site)
        self.articles = {str(p["id"]): p for p in articles}
        self.matches = defaultdict(list)
        self.failures = []
        self.pages = {}
        self.sitemaps = []
        self.base_path = urlsplit(self.site).path
        self.limit_hit = False
        self.skipped = 0

    def allowed(self, url, sitemap=False):
        try:
            p = urlsplit(url)
            if p.scheme not in ("http", "https") or p.username or p.password:
                return False
            if host_key(url) != host_key(self.site):
                return False
            return sitemap or self.base_path == "/" or (p.path or "/").startswith(self.base_path)
        except ValueError:
            return False

    def tidy(self, base, link):
        try:
            u = urlsplit(urljoin(base, html.unescape(link.strip())))
            return urlunsplit((u.scheme, u.netloc, u.path or "/", u.query, ""))
        except ValueError:
            return ""

    def get(self, url):
        try:
            result = request(url)
            if not self.allowed(result[3], sitemap=True):
                return None, "Redirected outside the given site"
            return result, None
        except HTTPFailure as e:
            return None, f"HTTP {e.status}"
        except ReportError as e:
            return None, str(e)
        except (urllib.error.URLError, OSError, ValueError, EOFError) as e:
            return None, type(e).__name__

    @staticmethod
    def text(result):
        try:
            return result[0].decode(result[2] or "utf-8", "replace")
        except LookupError:
            return result[0].decode("utf-8", "replace")

    def found_ids(self, text):
        return set(re.findall(r"(?<!\d)[0-9]+(?!\d)", html.unescape(text))) & self.articles.keys()

    def record(self, url, ids, parser=None):
        for ident in ids:
            p = self.articles[ident]
            primary = ident in re.findall(r"(?<!\d)[0-9]+(?!\d)", unquote(url))
            if parser:
                title = normalize_text(p.get("title") or "")
                if title:
                    for t in ["".join(parser.title), "".join(parser.h1)] + parser.og:
                        nt = normalize_text(t)
                        if nt == title or nt.startswith(title + " "):
                            primary = True
                elif ident in parser.original_ids:
                    primary = True
            if not any(m["url"] == url for m in self.matches[ident]):
                self.matches[ident].append({"url": url, "primary": primary})

    def slug(self, ident):
        s = normalize_text(self.articles[ident].get("title") or "").replace(" ", "-")[:40].strip("-")
        return s if len(s) >= 8 else ""

    def priority(self, u):
        low = unquote(u).lower()
        if u == self.site:
            return 0
        return 0 if any(s and s in low for s in self.slugs) else 1

    def read_pages(self, urls, limit):
        todo = list(dict.fromkeys(u for u in urls if u not in self.pages and self.allowed(u)))
        remaining = max(0, limit - len(self.pages))
        if len(todo) > remaining:
            self.limit_hit = True
            self.skipped += len(todo) - remaining
            todo = todo[:remaining]
        for u in todo:
            self.pages[u] = []

        with ThreadPoolExecutor(max_workers=12) as pool:
            for done, (u, (result, error)) in enumerate(zip(todo, pool.map(self.get, todo)), 1):
                self.record(u, self.found_ids(unquote(u)))
                if error:
                    self.failures.append((u, error))
                else:
                    body, ctype, _, final = result
                    if ctype in ("text/html", "application/xhtml+xml"):
                        parser = PageParser()
                        text = self.text(result)
                        try:
                            parser.feed(text)
                            parser.close()
                        except Exception:
                            self.failures.append((u, "Could not parse the page"))
                        self.record(final, self.found_ids(text), parser)
                        links = []
                        for link in parser.links:
                            target = self.tidy(final, link)
                            if target and self.allowed(target):
                                path = urlsplit(target).path.lower()
                                if not re.search(r"\.(?:png|jpe?g|gif|svg|webp|ico|css|js|py|pdf|zip|gz|json|tsv|csv|txt|xml|md|mp[34]|woff2?)$", path):
                                    links.append(target)
                        self.pages[u] = links
                    elif ctype.startswith("text/"):
                        self.record(final, self.found_ids(self.text(result)))
                if done % 50 == 0 or done == len(todo):
                    status(f"Checking website pages: {done} of {len(todo)} in this group; {len(self.pages)} checked in total.")

    def run(self, limit=2000):
        if not self.articles:
            return {}
        status(f"Reading the sitemap of {self.site}.")
        root = urlsplit(self.site)
        origin = urlunsplit((root.scheme, root.netloc, "/", "", ""))
        robots, _ = self.get(urljoin(origin, "robots.txt"))
        robots_maps = []
        if robots:
            for line in self.text(robots).splitlines():
                m = re.match(r"\s*sitemap\s*:\s*(\S+)", line, re.I)
                if m:
                    robots_maps.append(m.group(1))
        default = urljoin(self.site, "sitemap.xml")
        queue = list(dict.fromkeys(robots_maps + [default]))
        seen = set()
        urls = []
        sitemap_failures = []
        tried_alternative = False
        alternative = urljoin(self.site, "sitemap_index.xml")
        while queue or (not self.sitemaps and not tried_alternative):
            if not queue:
                tried_alternative = True
                queue.append(alternative)
            sm = queue.pop(0)
            if sm in seen:
                continue
            seen.add(sm)
            if not self.allowed(sm, sitemap=True):
                sitemap_failures.append((sm, "Sitemap is outside the given website"))
                continue
            result, error = self.get(sm)
            if error:
                sitemap_failures.append((sm, error))
                continue
            try:
                tree = ET.fromstring(result[0])
            except ET.ParseError:
                sitemap_failures.append((sm, "Sitemap is not valid XML"))
                continue
            kind = tree.tag.split("}")[-1]
            if kind not in ("urlset", "sitemapindex"):
                sitemap_failures.append((sm, "XML is not a sitemap"))
                continue
            self.sitemaps.append(sm)
            for entry in tree:
                for node in entry:
                    if node.tag.split("}")[-1] != "loc" or not node.text:
                        continue
                    loc = self.tidy(sm, node.text)
                    if kind == "sitemapindex":
                        queue.append(loc)
                    elif self.allowed(loc):
                        urls.append(loc)
                        self.record(loc, self.found_ids(unquote(loc)))
        if self.sitemaps:
            # A missing conventional sitemap is harmless if robots.txt names a working one.
            self.failures.extend(f for f in sitemap_failures if not (f[0] == default and default not in robots_maps))
        else:
            self.failures.extend(sitemap_failures)

        self.slugs = [self.slug(i) for i in self.articles]
        initial = list(dict.fromkeys([self.site] + urls))
        initial.sort(key=self.priority)
        self.read_pages(initial, limit)

        def missing():
            return {i for i in self.articles if not any(m["primary"] for m in self.matches.get(i, []))}

        # Some websites omit recent pages from their sitemap.
        for round_number in range(3):
            absent = missing()
            if not absent or len(self.pages) >= limit:
                break
            extra = []
            sources = {m["url"].rstrip("/") for i in absent for m in self.matches.get(i, [])}
            missing_slugs = [self.slug(i) for i in absent if self.slug(i)]
            if round_number > 0:
                sources.add(self.site.rstrip("/"))
            for u, links in self.pages.items():
                for link in links:
                    if link in self.pages:
                        continue
                    low = unquote(link).lower()
                    likely = any(t in low for t in missing_slugs) or any(i in low for i in absent)
                    if likely or (round_number > 0 and u.rstrip("/") in sources):
                        extra.append(link)
            extra = list(dict.fromkeys(u for u in extra if u not in self.pages))
            if not extra:
                break
            extra.sort(key=self.priority)
            status(f"Following additional website links ({len(extra)}) to look for articles not yet matched by title ({len(absent)}).")
            self.read_pages(extra, limit)

        result = {}
        for ident, found in self.matches.items():
            found = sorted(found, key=lambda m: (not m["primary"], urlsplit(m["url"]).path == self.base_path, m["url"]))
            result[ident] = {"url": found[0]["url"], "primary": found[0]["primary"], "all": found}
        return result


def read_tsv_lines(path):
    try:
        with open(path, encoding="utf-8-sig", newline="") as f:
            lines = f.read().splitlines()
    except OSError as e:
        raise ReportError(f"Cannot read {Path(path).name}: {e.strerror}.") from e
    comments = [line for line in lines if line.startswith("#")]
    content = [(i + 1, line) for i, line in enumerate(lines) if line.strip() and not line.startswith("#")]
    if not content:
        raise ReportError(f"{Path(path).name} has no column headings.")
    return comments, content[0][1].split("\t"), content[1:]


HEADER_ID = re.compile(r"@([A-Za-z0-9_]{1,15}).*?calendar month (\d{4}-\d{2})")


def read_previous(path, handle, month):
    comments, header, lines = read_tsv_lines(path)
    if header != COLS:
        raise ReportError(f"Previous file {Path(path).name} does not have the expected 15 columns.")
    meta = "\n".join(comments)
    account = HEADER_ID.search(meta)
    if not account:
        raise ReportError(f"Previous file {Path(path).name} does not identify its account and month.")
    if account.group(1).lower() != handle.lower() or account.group(2) != previous_month(month):
        raise ReportError(f"Previous file {Path(path).name} must belong to @{handle} and month {previous_month(month)}.")
    rows = []
    for lineno, line in lines:
        cells = line.split("\t")
        if len(cells) != len(COLS):
            raise ReportError(f"{Path(path).name}, line {lineno}: expected 15 columns, found {len(cells)}.")
        r = dict(zip(COLS, cells))
        if r["type"] not in dict(TYPES):
            raise ReportError(f"{Path(path).name}, line {lineno}: unknown item type.")
        for m in METRICS:
            try:
                r[m] = int(r[m]) if r[m] != "" else None
            except ValueError:
                raise ReportError(f"{Path(path).name}, line {lineno}: invalid number in {m}.") from None
        rows.append(r)
    tzmatch = re.search(r"calendar month \d{4}-\d{2} \(([^)]+)\)", meta)
    return rows, tzmatch.group(1) if tzmatch else ""


def find_previous(folder, handle, month):
    prev = previous_month(month)
    candidates = []
    for p in Path(folder).glob("*.tsv"):
        low = p.name.lower()
        if low == f"monthly-{prev}.tsv" or low.startswith(f"x_{handle.lower()}_monthly_{prev}_made_"):
            try:
                comments, _, _ = read_tsv_lines(p)
            except ReportError:
                if low == f"monthly-{prev}.tsv":
                    continue
                raise
            m = HEADER_ID.search("\n".join(comments))
            if m and m.group(1).lower() == handle.lower() and m.group(2) == prev:
                candidates.append(p)
    if not candidates:
        return None
    return max(candidates, key=lambda p: (p.stat().st_mtime_ns, p.name))


def load_issues(path):
    _, header, lines = read_tsv_lines(path)
    names = [h.strip().lower() for h in header]
    issue_col = next((i for i, h in enumerate(names) if h in ("issue_id", "issue")), None)
    status_col = next((i for i, h in enumerate(names) if h in ("status_id", "post_id", "tweet_id")), None)
    if issue_col is None or status_col is None:
        raise ReportError("The issues TSV needs the columns issue_id and status_id.")
    mappings = []
    seen = set()
    for lineno, line in lines:
        cells = line.split("\t")
        if len(cells) != len(header):
            raise ReportError(f"Issues file, line {lineno}: expected {len(header)} columns, found {len(cells)}.")
        issue = cells[issue_col].strip()
        ids = [x.strip() for x in re.split(r"[;,]", cells[status_col]) if x.strip()]
        if not issue or not ids:
            raise ReportError(f"Issues file, line {lineno}: issue_id and status_id are required.")
        description = ""
        for key in ("description", "title", "summary", "issue_title"):
            if key in names and cells[names.index(key)].strip():
                description = cells[names.index(key)].strip()
                break
        state = cells[names.index("status")].strip() if "status" in names else ""
        for ident in ids:
            m = re.fullmatch(r"https?://(?:www\.)?(?:x\.com|twitter\.com)/[^/]+/status(?:es)?/(\d+)/?", ident)
            if m:
                ident = m.group(1)
            if not ident.isdigit():
                raise ReportError(f"Issues file, line {lineno}: status_id must be a numeric X status ID.")
            key = (issue, ident)
            if key not in seen:
                mappings.append({"issue": issue, "id": ident, "description": description, "state": state})
                seen.add(key)
    return mappings


def values(rows, m):
    return [r[m] for r in rows if r[m] is not None]


def total(rows, m):
    v = values(rows, m)
    return sum(v) if v or not rows else None


def median(rows, m):
    v = values(rows, m)
    return statistics.median(v) if v else None


def totals_sentence(rows):
    parts = []
    for m in METRICS:
        t = total(rows, m)
        singular = {"impressions": "view", "likes": "like", "replies": "reply",
                    "reposts": "repost", "quotes": "quote", "bookmarks": "bookmark"}
        label = singular[m] if t == 1 else LABELS[m]
        parts.append(f"{num(t)} {label}" if t is not None else f"an unavailable number of {LABELS[m]}")
    return ", ".join(parts[:-1]) + ", and " + parts[-1]


def item_link(r):
    label = r["title_or_excerpt"] or f"Item {r['post_id']}"
    if len(label) > 160:
        label = label[:157].rstrip() + "..."
    return f"[{md(label)}]({safe_url(r['url'])})"


def web(u):
    return "<" + safe_url(u) + ">"


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for block in iter(lambda: f.read(65536), b""):
            h.update(block)
    return h.hexdigest()


def change(current, previous):
    if current is None or previous is None:
        return "unavailable"
    delta = current - previous
    sign = "+" if delta > 0 else ""
    if previous:
        pct = 100 * delta / previous
        return f"{sign}{num(delta)} ({'+' if pct > 0 else ''}{pct:.1f}%)"
    return f"{sign}{num(delta)} (percentage unavailable because the previous value was zero)"


def narrative(args, d, rows, handle, tzname, made, raw_path, page_count, notes, reader, matches, previous, issues):
    month = args.month
    tz = ZoneInfo(tzname)
    start, end = bounds(month, tz)
    snapshot = parse_time(d["fetched_at_utc"]).astimezone(tz)
    out = []

    def add(s=""):
        out.append(s)

    def heading(s):
        add("## " + s)
        add()

    add(f"# X monthly report for @{handle}, {month}")
    add()
    add(f"This program examined the items published by @{handle} from "
        f"{start.strftime('%Y-%m-%d %H:%M')} up to, but not including, {end.strftime('%Y-%m-%d %H:%M')} ({tzname}). "
        f"The counts from X are as of {snapshot.strftime('%Y-%m-%d %H:%M %Z')}.")
    add()
    groups = {t: [r for r in rows if r["type"] == t] for t, _ in TYPES}
    add(f"Counts by type: articles, {len(groups['article'])}; original posts, {len(groups['post'])}; "
        f"replies, {len(groups['reply'])}.")
    add()
    if notes:
        heading("Completeness")
        for n in notes:
            add("- " + n)
        add()

    heading("Totals and medians")
    add("All items together have " + totals_sentence(rows) + ".")
    if rows:
        add()
        add(f"The median per item is {num(median(rows, 'impressions'))} views.")
    add()
    for t, label in TYPES:
        g = groups[t]
        add(f"### {label[0].upper() + label[1:]}")
        add()
        add(f"There are {len(g)} {label}.")
        add()
        if g:
            add("Together they have " + totals_sentence(g) + ".")
            add()
            add("The medians per item are " + "; ".join(f"{num(median(g, m))} {LABELS[m]}" for m in METRICS) + ".")
            add()

    heading("Items with the most views")
    if not rows:
        add("No items were returned for this month.")
        add()
    for t, label in TYPES:
        g = [r for r in groups[t] if r["impressions"] is not None]
        if not g:
            continue
        ranked = sorted(g, key=lambda r: (-r["impressions"], r["created_at_ct"], r["post_id"]))[:5]
        add(f"The following list shows {len(ranked)} of {len(groups[t])} {label}, ordered by views.")
        add()
        for i, r in enumerate(ranked, 1):
            match = matches.get(r["post_id"])
            extra = f" Found on the website at {web(match['url'])}." if match and match["primary"] else ""
            add(f"{i}. {item_link(r)}, published {r['created_at_ct']}: "
                f"{num(r['impressions'])} views, {num(r['likes'])} likes, {num(r['replies'])} replies, "
                f"{num(r['reposts'])} reposts, {num(r['quotes'])} quotes, and {num(r['bookmarks'])} bookmarks.{extra}")
        add()

    heading("Articles published this month")
    if groups["article"]:
        add(f"The {len(groups['article'])} articles, in order of publication, are:")
        add()
        for i, r in enumerate(groups["article"], 1):
            add(f"{i}. {r['created_at_ct']}: {item_link(r)}.")
    else:
        add("No articles were returned for this month.")
    add()

    heading("Comparison with the previous month")
    prev_month = previous_month(month)
    if previous:
        prev_path, prev_rows, prev_tz = previous
        add(f"The program compared this month with {code(prev_path.name)}, which contains {len(prev_rows)} items for {prev_month}.")
        add()
        comparisons = [("All items", rows, prev_rows)] + [
            (label[0].upper() + label[1:], groups[t], [r for r in prev_rows if r["type"] == t]) for t, label in TYPES]
        for label, cur, old in comparisons:
            add(f"- {label}: {num(len(old))} items previously and {num(len(cur))} now, a change of {change(len(cur), len(old))}. "
                f"Views were {num(total(old, 'impressions'))} previously and are {num(total(cur, 'impressions'))} now, "
                f"a change of {change(total(cur, 'impressions'), total(old, 'impressions'))}. "
                f"Median views were {num(median(old, 'impressions'))} previously and are {num(median(cur, 'impressions'))} now.")
        add()
        add("Each month's figures come from the time that month was read. The two sets of items have had different amounts of time to accumulate views.")
        if prev_tz and prev_tz != tzname:
            add()
            add(f"The previous file used the time zone {md(prev_tz)}; this report uses {md(tzname)}.")
    else:
        add(f"No table for @{handle} from {prev_month} was found in this folder, so this report has no comparison with the previous month.")
    add()

    if args.site:
        heading(f"Articles on {urlsplit(args.site).hostname}")
        arts = groups["article"]
        primary = [r for r in arts if r["post_id"] in matches and matches[r["post_id"]]["primary"]]
        mentioned = [r for r in arts if r["post_id"] in matches and not matches[r["post_id"]]["primary"]]
        absent = [r for r in arts if r["post_id"] not in matches]
        add(f"The program found {len(primary)} of {len(arts)} articles on {web(args.site)}. "
            f"Another {len(mentioned)} articles have their status ID only in mentions on other pages, "
            f"and {len(absent)} articles were not found.")
        add()
        add(f"The website was checked on {made.strftime('%Y-%m-%d %H:%M %Z')}. "
            f"Sitemap files read: {len(reader.sitemaps)}. Website pages checked: {len(reader.pages)}. "
            f"Website pages that could not be read: {sum(1 for f in reader.failures if f[0] in reader.pages)}. "
            "It searched for each article's exact X status ID. A page is treated as the article itself when its title or main heading "
            "begins with the X article title, or when the page address contains that status ID.")
        add()
        for r in primary:
            add(f"- {item_link(r)} is at {web(matches[r['post_id']]['url'])}.")
        for r in mentioned:
            links = ", ".join(web(m["url"]) for m in matches[r["post_id"]]["all"][:5])
            add(f"- {item_link(r)} is mentioned at {links}; no page with a matching article title was found.")
        for r in absent:
            add(f"- {item_link(r)} was not found on the checked website pages.")
        if reader.failures or reader.limit_hit:
            add()
            add("The website check was incomplete.")
            add()
            if reader.limit_hit:
                add(f"- The website page limit of {args.site_limit} was reached; {reader.skipped} discovered pages were not checked.")
            for u, err in reader.failures[:20]:
                add(f"- Could not read {web(u)}: {md(err)}.")
            if len(reader.failures) > 20:
                add(f"- There were {len(reader.failures) - 20} additional website errors.")
        add()

    if issues is not None:
        heading("Articles that record issues")
        arts = {r["post_id"]: r for r in groups["article"]}
        related = defaultdict(list)
        for m in issues:
            if m["id"] in arts:
                related[m["id"]].append(m)
        linked_issues = {m["issue"] for ms in related.values() for m in ms}
        add(f"The supplied mapping file {code(Path(args.issues).name)} links {len(related)} of {len(arts)} articles "
            f"to {len(linked_issues)} issues.")
        add()
        for r in groups["article"]:
            if r["post_id"] in related:
                desc = []
                for m in related[r["post_id"]]:
                    s = md(m["issue"])
                    if m["description"]:
                        s += " (" + md(m["description"]) + ")"
                    if m["state"]:
                        s += ", recorded status: " + md(m["state"])
                    desc.append(s)
                add(f"- {item_link(r)} records " + "; ".join(desc) + ".")
        add()
        month_ids = {r["post_id"]: r for r in rows}
        other = [m for m in issues if m["id"] in month_ids and m["id"] not in arts]
        if other:
            add(f"{len(other)} additional issue mappings refer to posts or replies from this month:")
            add()
            for m in other:
                add(f"- {md(m['issue'])}: {item_link(month_ids[m['id']])}.")
            add()
        outside = sum(1 for m in issues if m["id"] not in month_ids)
        add(f"{outside} of {len(issues)} issue mappings refer to items that are not in this month's results.")
        add()
        add("Only the supplied mapping determines this section. An article without a mapping may still record an issue.")
        add()

    heading("Source of this report")
    add(f"This report was generated by x-monthly-report version {VERSION} on {made.strftime('%Y-%m-%d %H:%M %Z')}, "
        "using fixed counting rules and fixed sentences. No AI wrote or changed this report.")
    add()
    add(f"The data came from the X API v2 user timeline for @{handle}"
        + (f" (user ID {md(d['user_id'])})" if d.get("user_id") else "")
        + f", read on {parse_time(d['fetched_at_utc']).astimezone(timezone.utc).strftime('%Y-%m-%d %H:%M:%S UTC')}, "
        f"across {page_count} pages. "
        + ("This run rebuilt the report from a saved fetch." if args.raw else "This run fetched the data from X."))
    add()
    add(f"Saved data file: {code(raw_path.name)}. SHA-256: {code(sha256(raw_path))}.")
    if isinstance(d.get("pages"), int):
        add()
        add("The saved data use the earlier monthly review format, in which the original X responses had already been converted to a simplified list.")
    add()

    heading("Limitations")
    add("- X view counts include the account owner's own views and repeated views. They are not counts of unique readers.")
    add(f"- Link clicks and profile clicks are private metrics. This program requests only public metrics, so the {code('url_link_clicks')} and {code('profile_clicks')} columns are blank.")
    add("- The X user timeline generally provides only the most recent 3,200 items. Deleted, protected, or otherwise unavailable items may be missing.")
    add("- Reposts are excluded. Each remaining item is counted once: an article is an article even if it is also a reply; otherwise a reply is a reply, and any other item is an original post. Quoted posts are original posts unless they are articles or replies.")
    add("- If X does not return the article information, this program cannot identify an item as an article.")
    add("- Later items have had less time to accumulate views than earlier items. These figures describe the recorded data and do not establish why differences occurred.")
    add("- Topic tags in the table are assigned by fixed keyword matching and may be incomplete or incorrect.")
    add()
    return "\n".join(out)


def reserve_names(folder, handle, month, made):
    base = f"X_{handle}_monthly_{month}_made_{made.strftime('%Y-%m-%d')}"
    n = 1
    while True:
        stem = base if n == 1 else f"{base}_{n}"
        paths = {
            "raw": Path(folder) / f"{stem}_raw.json",
            "tsv": Path(folder) / f"{stem}.tsv",
            "md": Path(folder) / f"{stem}.md",
        }
        if not any(p.exists() for p in paths.values()) and not paths["md"].with_suffix(".html").exists():
            return paths
        n += 1


def parser():
    p = argparse.ArgumentParser(
        description="Write a monthly report of an X account's articles, posts, and replies. "
                    "Fetching requires the X API v2 bearer token in X_BEARER_TOKEN.",
        epilog="Output files are written in the current folder. Earlier files are kept when the program is run again.")
    p.add_argument("handle", help="X account name, with or without @")
    p.add_argument("month", help="calendar month, YYYY-MM")
    p.add_argument("--raw", metavar="FILE", help="rebuild from a saved JSON fetch without contacting X")
    p.add_argument("--site", metavar="URL", help="check this website for each article's X status ID")
    p.add_argument("--site-limit", type=int, default=2000, metavar="N", help="maximum website pages to check (default: 2000)")
    p.add_argument("--issues", metavar="TSV", help="TSV mapping issue_id to status_id; adds a section about articles recording issues")
    p.add_argument("--previous", metavar="TSV", help="previous month's table; otherwise the current folder is searched")
    p.add_argument("--timezone", metavar="ZONE", help="calendar time zone, for example America/Chicago or UTC (default: America/Chicago, or the saved fetch's time zone)")
    p.add_argument("--open", action="store_true", help="open the finished report in the default web browser")
    p.add_argument("--version", action="version", version=VERSION)
    return p


def render_inline(text):
    """Render the limited Markdown forms used by this report as safe HTML."""
    result = []
    i = 0
    while i < len(text):
        c = text[i]
        if c == "\\" and i + 1 < len(text) and (text[i + 1] in "\\*_[]|#<" or text[i + 1] == BT):
            result.append(html.escape(text[i + 1]))
            i += 2
            continue
        if c == BT:
            j = text.find(BT, i + 1)
            if j > i:
                result.append("<code>" + html.escape(text[i + 1:j]) + "</code>")
                i = j + 1
                continue
        if c == "<":
            m = re.match(r"<(https?://[^>]+)>", text[i:])
            if m:
                u = html.escape(html.unescape(m.group(1)), quote=True)
                result.append(f'<a href="{u}">{u}</a>')
                i += len(m.group(0))
                continue
        if c == "[":
            m = re.match(r"\[((?:\\.|[^\]\\])*)\]\((https?://[^)]+)\)", text[i:])
            if m:
                u = html.escape(html.unescape(m.group(2)), quote=True)
                result.append(f'<a href="{u}">{render_inline(m.group(1))}</a>')
                i += len(m.group(0))
                continue
        if c == "&":
            m = re.match(r"&(?:amp|lt|gt);", text[i:])
            if m:
                result.append(m.group(0))
                i += len(m.group(0))
                continue
        result.append(html.escape(c))
        i += 1
    return "".join(result)


def open_report(path, report):
    """Create and open an HTML viewing copy in the default browser."""
    view = path.with_suffix(".html")
    body = []
    list_type = None
    for line in report.splitlines():
        ordered = re.match(r"^\d+\. (.*)$", line)
        current = "ul" if line.startswith("- ") else "ol" if ordered else None
        if current != list_type:
            if list_type:
                body.append(f"</{list_type}>")
            if current:
                body.append(f"<{current}>")
            list_type = current
        if not line:
            continue
        h = re.match(r"^(#{1,3}) (.*)$", line)
        if h:
            level = len(h.group(1))
            body.append(f"<h{level}>{render_inline(h.group(2))}</h{level}>")
        elif current:
            text = line[2:] if current == "ul" else ordered.group(1)
            body.append(f"<li>{render_inline(text)}</li>")
        else:
            body.append(f"<p>{render_inline(line)}</p>")
    if list_type:
        body.append(f"</{list_type}>")
    title = report.splitlines()[0].lstrip("# ")
    document = (
        '<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width, initial-scale=1">'
        f"<title>{html.escape(title)}</title><style>"
        "body{font-family:system-ui,sans-serif;font-size:18px;line-height:1.55;color:#111;background:#fff;"
        "max-width:60rem;margin:auto;padding:20px;overflow-wrap:anywhere}a{color:#003db3}li{margin:.35em 0}"
        "</style></head><body>\n" + "\n".join(body) + "\n</body></html>\n")
    with open(view, "x", encoding="utf-8") as f:
        f.write(document)
    status(view.name)
    try:
        opened = webbrowser.open(view.resolve().as_uri())
    except webbrowser.Error:
        opened = False
    if not opened:
        status(f"Could not open the browser automatically. Open {view.name} in your browser.")


def run(argv=None):
    args = parser().parse_args(argv)
    handle = args.handle[1:] if args.handle.startswith("@") else args.handle
    if not re.fullmatch(r"[A-Za-z0-9_]{1,15}", handle):
        raise ReportError("The X account name must contain 1 to 15 letters, numbers, or underscores.")
    if args.site_limit < 1:
        raise ReportError("--site-limit must be at least 1.")
    if args.site:
        args.site = validate_site(args.site)

    d = None
    if args.raw:
        status(f"Reading saved data from {Path(args.raw).name}.")
        try:
            with open(args.raw, encoding="utf-8") as f:
                d = json.load(f)
        except OSError as e:
            raise ReportError(f"Cannot read {Path(args.raw).name}: {e.strerror}.") from e
        except json.JSONDecodeError as e:
            raise ReportError(f"{Path(args.raw).name} is not valid JSON.") from e
        if not isinstance(d, dict):
            raise ReportError("The saved JSON must be an object.")
        saved = saved_user(d)
        if not saved or saved.lower() != handle.lower():
            raise ReportError(f"The saved file belongs to @{saved or 'an unknown account'}, not @{handle}.")
        handle = saved

    tzname = args.timezone or (d.get("timezone") if d else None) or "America/Chicago"
    try:
        tz = ZoneInfo(tzname)
    except Exception:
        raise ReportError(f"Time zone {tzname} is unavailable. Install the system's time zone data or choose another valid time zone.") from None
    start, end = bounds(args.month, tz)

    issues = load_issues(args.issues) if args.issues else None
    folder = Path.cwd()
    previous = None
    prev_path = Path(args.previous) if args.previous else find_previous(folder, handle, args.month)
    if prev_path:
        prev_rows, prev_tz = read_previous(prev_path, handle, args.month)
        previous = (prev_path, prev_rows, prev_tz)

    made = datetime.now(tz)
    paths = reserve_names(folder, handle, args.month, made)
    written = []
    if args.raw:
        raw_path = Path(args.raw)
    else:
        token = os.environ.get("X_BEARER_TOKEN", "").strip()
        if not token:
            raise ReportError("X_BEARER_TOKEN is not set. Set it to your X API v2 bearer token, or use --raw FILE to rebuild from saved data.")
        raw_path = paths["raw"]
        d = fetch(handle, args.month, tz, tzname, token, raw_path)
        written.append(raw_path)

    if not d.get("fetched_at_utc"):
        raise ReportError("The saved data have no fetched_at_utc time.")
    if d.get("month") and d["month"] != args.month:
        raise ReportError(f"The saved file is for {d['month']}, not {args.month}.")
    window = d.get("window_utc")
    if not d.get("month") and isinstance(window, list) and len(window) == 2:
        saved_start = parse_time(window[0]).astimezone(tz)
        if saved_start.strftime("%Y-%m") != args.month:
            raise ReportError(f"The saved file starts in {saved_start.strftime('%Y-%m')}, not {args.month}.")

    posts, page_count = load_posts(d)
    notes = []
    if d.get("complete") is False:
        notes.append("This report is incomplete because the saved fetch stopped before all X pages were received.")
    if d.get("month_in_progress"):
        notes.append("The month had not finished when X was read. Items published after that time are not included.")
    elif isinstance(window, list) and len(window) == 2:
        if parse_time(window[0]) > start or parse_time(window[1]) < end:
            notes.append("The saved fetch does not cover the entire requested month in the selected time zone.")

    api_errors = 0
    if isinstance(d.get("pages"), list):
        api_errors = sum(len(page.get("errors") or []) for page in d["pages"])
    if api_errors:
        notes.append(f"X returned {api_errors} errors within the fetched pages. The saved data contain these errors, and some items may be missing.")

    status(f"Counting {len(posts)} received items.")
    selected = {}
    duplicates = outside = reposts = 0
    for original in posts:
        p = normalize(original)
        ident = str(p.get("id", ""))
        if not ident.isdigit():
            raise ReportError("An item has no valid numeric X status ID.")
        created = parse_time(p.get("created_at", "")).astimezone(timezone.utc)
        if not (start.astimezone(timezone.utc) <= created < end.astimezone(timezone.utc)):
            outside += 1
            continue
        if p["type"] == "repost":
            reposts += 1
            continue
        if ident in selected:
            duplicates += 1
            continue
        p["id"] = ident
        selected[ident] = p

    matches = {}
    reader = None
    if args.site:
        reader = SiteReader(args.site, [p for p in selected.values() if p["type"] == "article"])
        matches = reader.run(args.site_limit)

    snapshot = parse_time(d["fetched_at_utc"]).astimezone(tz).strftime("%Y-%m-%d %H:%M %Z")
    rows = []
    for p in selected.values():
        pm = p.get("pm") or {}
        excerpt = p.get("title") or re.sub(r"\s+", " ", p.get("text") or "")[:140]
        rows.append({
            "post_id": p["id"],
            "created_at_ct": parse_time(p["created_at"]).astimezone(tz).strftime("%Y-%m-%d %H:%M"),
            "type": p["type"],
            "tags": make_tags(p, args.site, matches.get(p["id"])),
            "url": f"https://x.com/{handle}/status/{p['id']}",
            "title_or_excerpt": private_safe(excerpt),
            "impressions": metric(pm, "impression_count"),
            "likes": metric(pm, "like_count"),
            "replies": metric(pm, "reply_count"),
            "reposts": metric(pm, "retweet_count", "repost_count"),
            "quotes": metric(pm, "quote_count"),
            "bookmarks": metric(pm, "bookmark_count"),
            "url_link_clicks": "",
            "profile_clicks": "",
            "snapshot_at_ct": snapshot,
        })
    rows.sort(key=lambda r: (parse_time(selected[r["post_id"]]["created_at"]), r["post_id"]))
    missing = {m: sum(r[m] is None for r in rows) for m in METRICS}
    missing = {m: n for m, n in missing.items() if n}
    if missing:
        notes.append("X did not return some public metrics: " + ", ".join(
            f"{LABELS[m]} missing for {n} items" for m, n in missing.items())
            + ". Missing values are blank in the table and are omitted from that metric's totals and medians.")

    status("Writing the table and the narrative report.")
    header = [
        f"# X monthly snapshot for @{handle}, calendar month {args.month} ({tzname})",
        f"# source: X API v2 user timeline (public_metrics), read {snapshot}; {len(rows)} posts over {page_count} pages",
        f"# generated by x-monthly-report {VERSION}; saved data: {raw_path.name}",
        "# type: article | post | reply. tags: semicolon-separated (on_* website matches, has_link, link_*, topic_* keyword tags)",
        "# url_link_clicks and profile_clicks are blank: these private metrics were not requested",
        "# impressions = X impression_count (includes self-views and repeat loads)",
        f"# excluded from received data: {outside} outside the month, {reposts} reposts, {duplicates} duplicates",
    ]
    if tzname != "America/Chicago":
        header.append(f"# column names created_at_ct and snapshot_at_ct are retained for compatibility; the values use {tzname}")
    for n in notes:
        header.append("# completeness: " + clean(n))

    report = narrative(args, d, rows, handle, tzname, made, raw_path, page_count, notes,
                       reader, matches, previous, issues)
    with open(paths["tsv"], "x", encoding="utf-8", newline="") as f:
        f.write("\n".join(header) + "\n")
        f.write("\t".join(COLS) + "\n")
        for r in rows:
            f.write("\t".join("" if r[c] is None else private_safe(r[c]) for c in COLS) + "\n")
    written.append(paths["tsv"])
    with open(paths["md"], "x", encoding="utf-8") as f:
        f.write(report)
    written.append(paths["md"])
    for p in written:
        status(p.name)
    if args.open:
        status("Opening the report in the web browser.")
        open_report(paths["md"], report)
    status(f"Done: {len(rows)} items, {page_count} pages")
    return 0


def main():
    try:
        return run()
    except ReportError as e:
        print(f"Stopped: {e}", file=sys.stderr, flush=True)
        return 1
    except KeyboardInterrupt:
        print("Stopped by the user before finishing.", file=sys.stderr, flush=True)
        return 130
    except OSError as e:
        print(f"Stopped: {e.strerror or type(e).__name__}" + (f" ({Path(e.filename).name})" if e.filename else ""),
              file=sys.stderr, flush=True)
        return 1


if __name__ == "__main__":
    sys.exit(main())

# MIT License
#
# Copyright (c) 2027 Richard Collins, The Internet Foundation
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
