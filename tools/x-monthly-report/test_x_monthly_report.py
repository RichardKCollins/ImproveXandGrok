#!/usr/bin/env python3
"""Tests for x_monthly_report.py. Uses only the Python standard library and no live network."""
import contextlib
import copy
import io
import json
import os
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock
from urllib.parse import urlsplit, parse_qs

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import x_monthly_report as xm


def post(ident, created, text="A public post", views=10, **extra):
    p = {
        "id": str(ident),
        "created_at": created,
        "text": text,
        "public_metrics": {
            "impression_count": views, "like_count": 1, "reply_count": 2,
            "retweet_count": 0, "quote_count": 0, "bookmark_count": 3,
        },
    }
    p.update(extra)
    return p


ARTICLE = post(101, "2026-12-01T06:00:00Z", "https://t.co/article", 100,
               article={"title": "Open records"})
REPLY = post(102, "2026-12-10T12:00:00Z", "Short", 20,
             referenced_tweets=[{"type": "replied_to", "id": "90"}],
             note_tweet={"text": "The full text of a long reply",
                         "entities": {"urls": [{"expanded_url": "https://example.org/page"}]}})
ORIGINAL = post(103, "2027-01-01T05:59:59Z", "An original post", 40,
                referenced_tweets=[{"type": "quoted", "id": "91"}])
BEFORE = post(104, "2026-12-01T05:59:59Z", "Previous month", 1000)
AFTER = post(105, "2027-01-01T06:00:00Z", "Next month", 1000)
MENTIONED = post(106, "2026-12-15T12:00:00Z", "Article", 50,
                 article={"title": "Another article"})


def saved():
    return {
        "user": "ExampleUser", "user_id": "123", "month": "2026-12",
        "timezone": "America/Chicago", "fetched_at_utc": "2027-01-01T12:00:00Z",
        "window_utc": ["2026-12-01T06:00:00Z", "2027-01-01T06:00:00Z"],
        "complete": True,
        "pages": [{"data": [copy.deepcopy(p) for p in [ARTICLE, REPLY, ORIGINAL, BEFORE, AFTER, MENTIONED, REPLY]],
                   "meta": {"result_count": 7}}],
    }


def table(path):
    _, header, rows = xm.read_tsv_lines(path)
    return header, [dict(zip(header, line.split("\t"))) for _, line in rows]


class ReportTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.old = os.getcwd()
        os.chdir(self.tmp.name)
        self.folder = Path(self.tmp.name)
        self.save(saved())

    def tearDown(self):
        os.chdir(self.old)
        self.tmp.cleanup()

    def save(self, data, name="saved.json"):
        Path(name).write_text(json.dumps(data), encoding="utf-8")

    def run_program(self, *args, handle="ExampleUser", month="2026-12"):
        out, err = io.StringIO(), io.StringIO()
        with mock.patch.object(sys, "argv", ["x_monthly_report.py", handle, month, *args]), \
                contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
            rc = xm.main()
        return rc, out.getvalue(), err.getvalue()

    def latest_report(self):
        files = sorted(self.folder.glob("X_*.md"), key=lambda p: p.stat().st_mtime_ns)
        return files[-1].read_text(encoding="utf-8")

    def test_raw_counts_boundaries_and_columns(self):
        with mock.patch.object(xm, "request", side_effect=AssertionError("Unexpected network request")):
            rc, out, err = self.run_program("--raw", "saved.json", handle="@exampleuser")
        self.assertEqual(rc, 0, err)
        self.assertTrue(out.strip().endswith("Done: 4 items, 1 pages"))
        header, rows = table(next(self.folder.glob("X_*.tsv")))
        self.assertEqual(header, [
            "post_id", "created_at_ct", "type", "tags", "url", "title_or_excerpt",
            "impressions", "likes", "replies", "reposts", "quotes", "bookmarks",
            "url_link_clicks", "profile_clicks", "snapshot_at_ct"])
        self.assertEqual([r["post_id"] for r in rows], ["101", "102", "106", "103"])
        self.assertEqual([r["type"] for r in rows], ["article", "reply", "article", "post"])
        self.assertEqual(rows[1]["title_or_excerpt"], "The full text of a long reply")
        self.assertIn("has_link", rows[1]["tags"])
        self.assertTrue(all(r["url_link_clicks"] == "" and r["profile_clicks"] == "" for r in rows))
        report = self.latest_report()
        self.assertIn("Counts by type: articles, 2; original posts, 1; replies, 1.", report)
        self.assertIn("210 views", report)
        self.assertIn("The median per item is 45 views.", report)
        self.assertIn("https://x.com/ExampleUser/status/101", report)
        self.assertIn("account owner's own views", report)
        self.assertIn("private metrics", report)
        self.assertNotIn("## Articles that record issues", report)
        self.assertNotIn("## Comparison with the previous month\n\nThe program compared", report)
        self.assertNotIn(str(self.folder), report)
        self.assertNotRegex(report.lower(), r"you should|we recommend|best time to post|post more")
        self.assertFalse(any(line.startswith("|") for line in report.splitlines()))

    def test_fetch_pagination_and_rebuild(self):
        calls = []

        def fake(url, token=None, limit=20_000_000):
            calls.append((url, token))
            u = urlsplit(url)
            if u.path == "/2/users/by/username/ExampleUser":
                data = {"data": {"id": "123", "username": "ExampleUser"}}
            elif u.path == "/2/users/123/tweets":
                q = parse_qs(u.query)
                self.assertEqual(q["tweet.fields"], ["created_at,public_metrics,article,entities,referenced_tweets,note_tweet"])
                self.assertEqual(q["start_time"], ["2026-12-01T06:00:00Z"])
                self.assertEqual(q["end_time"], ["2027-01-01T06:00:00Z"])
                if "pagination_token" not in q:
                    data = {"data": [ARTICLE, REPLY], "meta": {"next_token": "page2"}}
                else:
                    self.assertEqual(q["pagination_token"], ["page2"])
                    data = {"data": [ORIGINAL], "meta": {"result_count": 1}}
            else:
                raise AssertionError(url)
            return json.dumps(data).encode(), "application/json", "utf-8", url

        with mock.patch.dict(os.environ, {"X_BEARER_TOKEN": "test-secret-token"}), \
                mock.patch.object(xm, "request", side_effect=fake):
            rc, out, err = self.run_program()
        self.assertEqual(rc, 0, err)
        self.assertEqual(len(calls), 3)
        self.assertTrue(all(token == "test-secret-token" for _, token in calls))
        self.assertTrue(out.strip().endswith("Done: 3 items, 2 pages"))
        raw = next(self.folder.glob("*_raw.json"))
        self.assertNotIn("test-secret-token", raw.read_text() + out + err)
        first = next(self.folder.glob("X_*.tsv"))
        original_bytes = first.read_bytes()
        with mock.patch.object(xm, "request", side_effect=AssertionError("Unexpected network request")):
            rc, out, err = self.run_program("--raw", str(raw))
        self.assertEqual(rc, 0, err)
        tables = sorted(self.folder.glob("X_*.tsv"))
        self.assertEqual(len(tables), 2)
        self.assertEqual(table(tables[0]), table(tables[1]))
        self.assertEqual(first.read_bytes(), original_bytes)

    def test_legacy_data(self):
        legacy = {
            "user": "ExampleUser", "user_id": "123", "fetched_at_utc": "2027-01-01T12:00:00Z",
            "pages": 6, "window_utc": ["2026-12-01T06:00:00Z", "2027-01-01T06:00:00Z"],
            "posts": [xm.normalize(ARTICLE), xm.normalize(REPLY)],
        }
        self.save(legacy)
        rc, out, err = self.run_program("--raw", "saved.json")
        self.assertEqual(rc, 0, err)
        self.assertIn("Done: 2 items, 6 pages", out)

    def test_previous_month_and_issues(self):
        previous = saved()
        previous["month"] = "2026-11"
        previous["window_utc"] = ["2026-11-01T05:00:00Z", "2026-12-01T06:00:00Z"]
        previous["pages"] = [{"data": [BEFORE], "meta": {}}]
        self.save(previous, "november.json")
        rc, _, err = self.run_program("--raw", "november.json", month="2026-11")
        self.assertEqual(rc, 0, err)
        Path("issues.tsv").write_text(
            "# Example mapping\nissue_id\tstatus_id\tdescription\tstatus\n"
            "I001\t101\tRecords differ\topen\nI002\t101;999\t\tclosed\n", encoding="utf-8")
        rc, _, err = self.run_program("--raw", "saved.json", "--issues", "issues.tsv")
        self.assertEqual(rc, 0, err)
        report = next(self.folder.glob('X_ExampleUser_monthly_2026-12_*.md')).read_text()
        self.assertIn("All items: 1 items previously and 4 now, a change of +3 (+300.0%)", report)
        self.assertIn("links 1 of 2 articles to 2 issues", report)
        self.assertIn("I001 (Records differ), recorded status: open", report)
        self.assertIn("1 of 3 issue mappings refer to items that are not in this month's results.", report)

        other = self.folder / "other.tsv"
        source = next(self.folder.glob("X_ExampleUser_monthly_2026-11_*.tsv"))
        other.write_text(source.read_text().replace("@ExampleUser", "@SomeoneElse"))
        rc, _, err = self.run_program("--raw", "saved.json", "--previous", str(other))
        self.assertEqual(rc, 1)
        self.assertIn("must belong to @ExampleUser", err)

    def test_website_sitemap_and_unlisted_pages(self):
        site = "https://example.org"
        responses = {
            site + "/robots.txt": ("text/plain", "Sitemap: https://example.org/index.xml\n"),
            site + "/index.xml": ("application/xml",
                '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>https://example.org/pages.xml</loc></sitemap></sitemapindex>'),
            site + "/sitemap.xml": None,
            site + "/pages.xml": ("application/xml",
                '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
                '<url><loc>https://example.org/discussion/</loc></url>'
                '<url><loc>https://example.org/broken/</loc></url></urlset>'),
            site + "/": ("text/html", '<html><a href="/open-records/">Article</a><a href="https://elsewhere.org/">Elsewhere</a></html>'),
            site + "/discussion/": ("text/html",
                "<html><title>Discussion</title><body>See https://x.com/ExampleUser/status/101 and https://x.com/ExampleUser/status/106</body></html>"),
            site + "/broken/": None,
            site + "/open-records/": ("text/html",
                '<html><title>Open records - Example</title><h1>Open records</h1><a href="https://x.com/ExampleUser/status/101">Original on X</a></html>'),
        }

        def fake(url, token=None, limit=20_000_000):
            self.assertIsNone(token)
            self.assertIn(url, responses, url)
            value = responses[url]
            if value is None:
                raise xm.HTTPFailure(404)
            return value[1].encode(), value[0], "utf-8", url

        with mock.patch.dict(os.environ, {"X_BEARER_TOKEN": "test-secret-token"}), \
                mock.patch.object(xm, "request", side_effect=fake):
            rc, _, err = self.run_program("--raw", "saved.json", "--site", site)
        self.assertEqual(rc, 0, err)
        report = self.latest_report()
        self.assertIn("found 1 of 2 articles", report)
        self.assertIn("Another 1 articles have their status ID only in mentions", report)
        self.assertIn("is at <https://example.org/open-records/>", report)
        self.assertIn("The website check was incomplete.", report)
        self.assertIn("https://example.org/broken/", report)

    def test_errors_and_partial_fetch(self):
        with mock.patch.dict(os.environ, {}, clear=True):
            rc, _, err = self.run_program()
        self.assertEqual(rc, 1)
        self.assertIn("X_BEARER_TOKEN is not set", err)
        rc, _, err = self.run_program("--raw", "saved.json", handle="SomeoneElse")
        self.assertEqual(rc, 1)
        rc, _, err = self.run_program("--raw", "saved.json", month="2026-13")
        self.assertEqual(rc, 1)

        responses = [
            {"data": {"id": "123", "username": "ExampleUser"}},
            {"data": [ARTICLE], "meta": {"next_token": "again"}},
            {"data": [REPLY], "meta": {"next_token": "again"}},
        ]
        with mock.patch.dict(os.environ, {"X_BEARER_TOKEN": "test-secret-token"}), \
                mock.patch.object(xm, "api_get", side_effect=responses):
            rc, _, err = self.run_program()
        self.assertEqual(rc, 1)
        self.assertIn("repeated a pagination token", err)
        self.assertFalse(list(self.folder.glob("*.md")))
        raw = next(self.folder.glob("*_raw.json"))
        self.assertFalse(json.loads(raw.read_text())["complete"])
        rc, _, err = self.run_program("--raw", str(raw))
        self.assertEqual(rc, 0, err)
        self.assertIn("This report is incomplete", self.latest_report())

    def test_newer_api_fields(self):
        calls = []

        def fake(path, params, token):
            calls.append(dict(params))
            if path.startswith("/users/by/"):
                return {"data": {"id": "123", "username": "ExampleUser"}}
            if "tweet.fields" in params:
                raise xm.HTTPFailure(400, "The query parameter tweet.fields is not one of the allowed")
            return {"data": [post(201, "2026-12-02T00:00:00Z",
                                  referenced_posts=[{"type": "replied_to", "id": "1"}])], "meta": {}}

        with mock.patch.dict(os.environ, {"X_BEARER_TOKEN": "test-secret-token"}), \
                mock.patch.object(xm, "api_get", side_effect=fake):
            rc, _, err = self.run_program()
        self.assertEqual(rc, 0, err)
        self.assertIn("post.fields", calls[-1])
        _, rows = table(next(self.folder.glob("X_*.tsv")))
        self.assertEqual(rows[0]["type"], "reply")

    def test_empty_missing_metrics_privacy_and_viewer(self):
        data = saved()
        data["pages"] = [{"data": [], "meta": {"result_count": 0}}]
        self.save(data)
        rc, out, err = self.run_program("--raw", "saved.json")
        self.assertEqual(rc, 0, err)
        self.assertIn("Done: 0 items, 1 pages", out)

        p = post(301, "2026-12-03T00:00:00Z", "Device MACADDRESS <script>alert(1)</script>")
        del p["public_metrics"]["impression_count"]
        p["article"] = {"title": p["text"]}
        data["pages"] = [{"data": [p], "meta": {}}]
        self.save(data)
        with mock.patch.object(xm.webbrowser, "open", return_value=True) as opened:
            rc, _, err = self.run_program("--raw", "saved.json", "--open")
        self.assertEqual(rc, 0, err)
        self.assertEqual(opened.call_count, 1)
        view = next(self.folder.glob("*.html")).read_text()
        self.assertNotIn("<script>", view)
        self.assertIn("&lt;script&gt;", view)
        self.assertIn('<a href="https://x.com/ExampleUser/status/301">', view)
        for f in list(self.folder.glob("*.md")) + list(self.folder.glob("X_*.tsv")) + list(self.folder.glob("*.html")):
            self.assertNotIn(":".join(["aa", "bb", "cc", "dd", "ee", "ff"]), f.read_text())
        self.assertIn("X did not return some public metrics", self.latest_report())

    def test_published_december_example(self):
        folder = HERE / "examples" / "2026-12"
        if not folder.exists():
            self.skipTest("Published example is not present")
        tsv = next(folder.glob("X_*.tsv"))
        header, rows = table(tsv)
        self.assertEqual(header, xm.COLS)
        self.assertEqual(len(rows), 142)
        counts = {t: sum(r["type"] == t for r in rows) for t, _ in xm.TYPES}
        self.assertEqual(counts, {"article": 38, "post": 3, "reply": 101})
        self.assertEqual(sum(int(r["impressions"]) for r in rows), 57472)
        self.assertTrue(all(not r["url_link_clicks"] and not r["profile_clicks"] for r in rows))


if __name__ == "__main__":
    unittest.main(verbosity=2)
