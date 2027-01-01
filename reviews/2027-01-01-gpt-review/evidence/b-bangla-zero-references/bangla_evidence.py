#!/usr/bin/env python3
"""Evidence for item b: 93 pages with zero references in 'Bangla Wikipedia Balance and Content'
and 92 of 1,000 in 'Bangla Wikipedia Pages: HTML, Code, and Network'.

Reads only public files from the internet-surveys repository, and the public wikitext and
rendered HTML of the one differing page from Bangla Wikipedia at revision 9304851.
If a copy is already in ./inputs/, it is used; otherwise the file is downloaded.
Standard library only.

Usage: python3 bangla_evidence.py OUTPUT.txt
"""
import hashlib, json, re, sys, urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
INPUTS = HERE / "inputs"
RAW = "https://raw.githubusercontent.com/RichardKCollins/internet-surveys/main/"
SOURCES = {
    "balance-sample1000_needs.tsv": RAW + "bnwiki-2026-12-01/needs/sample1000_needs.tsv",
    "balance-sample-1000.tsv": RAW + "bnwiki-2026-12-01/samples/bnwiki_sample_1000_seed20261229.tsv",
    "balance-classify_needs.py": RAW + "bnwiki-2026-12-01/scripts/classify_needs.py",
    "pages-sample-1000-with-en.tsv": RAW + "bnwiki-pages-2026-12-29/samples/bnwiki_sample_1000_seed20261229_with_en_title.tsv",
    "pages-issue-flags-bn_desktop_1000.tsv": RAW + "bnwiki-pages-2026-12-29/results/issue-flags-bn_desktop_1000.tsv",
    "pages-html_bn_desktop_1000.tsv": RAW + "bnwiki-pages-2026-12-29/html/html_bn_desktop_1000.tsv",
    "pages-analyze_html.js": RAW + "bnwiki-pages-2026-12-29/scripts/analyze_html.js",
    "page-800680-rev9304851-wikitext.json": "https://bn.wikipedia.org/w/api.php?action=query&prop=revisions&rvprop=content|ids|timestamp&rvslots=main&revids=9304851&format=json&formatversion=2",
    "page-800680-rev9304851-rendered.html": "https://bn.wikipedia.org/w/index.php?oldid=9304851",
}

def get(name):
    p = INPUTS / name
    if not p.exists():
        INPUTS.mkdir(exist_ok=True)
        req = urllib.request.Request(SOURCES[name], headers={"User-Agent": "evidence-check/1.0 (richardcollins.org)"})
        with urllib.request.urlopen(req, timeout=120) as r:
            p.write_bytes(r.read())
    return p.read_bytes()

def rows(name):
    lines = [l for l in get(name).decode("utf-8").split("\n") if l and not l.startswith("#")]
    h = lines[0].split("\t")
    return [dict(zip(h, l.split("\t"))) for l in lines[1:]]

out = []
def p(s=""):
    out.append(s)

p("# Item b: Bangla zero-reference counts, evidence and calculation")
p()
p("Inputs (public):")
for name, url in SOURCES.items():
    b = get(name)
    p(f"- {name}: {url}")
    p(f"  sha256 {hashlib.sha256(b).hexdigest()}, {len(b)} bytes")
p()

bal_sample = rows("balance-sample-1000.tsv")
pag_sample = rows("pages-sample-1000-with-en.tsv")
same = [r["page_id"] for r in bal_sample] == [r["page_id"] for r in pag_sample]
p(f"Balance survey sample: {len(bal_sample)} pages. Pages survey sample: {len(pag_sample)} pages. Same page ids in the same order: {'yes' if same else 'no'}")

needs = rows("balance-sample1000_needs.tsv")
flags = rows("pages-issue-flags-bn_desktop_1000.tsv")
htmlm = rows("pages-html_bn_desktop_1000.tsv")
zb = {r["sample_rank"] for r in needs if r["ref_count"] == "0"}
zp = {r["sample_rank"] for r in flags if r["no_references"] == "1"}
zh = {r["sample_rank"] for r in htmlm if r["references"] == "0"}
p(f"Balance survey: rows with ref_count = 0 in balance-sample1000_needs.tsv: {len(zb)}")
p(f"Pages survey: rows with no_references = 1 in pages-issue-flags-bn_desktop_1000.tsv: {len(zp)}")
p(f"Pages survey: rows with references = 0 in pages-html_bn_desktop_1000.tsv: {len(zh)}")
p(f"Zero in both surveys: {len(zb & zp)}")
p(f"Zero only in the balance survey: {len(zb - zp)} (sample ranks {', '.join(sorted(zb - zp, key=int)) or 'none'})")
p(f"Zero only in the pages survey: {len(zp - zb)} (sample ranks {', '.join(sorted(zp - zb, key=int)) or 'none'})")
p()

rule1 = re.search(r"ref_count = .*", get("balance-classify_needs.py").decode("utf-8"))
rule2 = re.search(r"o\.references = .*", get("pages-analyze_html.js").decode("utf-8"))
p("Rule of the balance survey, from classify_needs.py:")
p("  " + (rule1.group(0).strip() if rule1 else "not found"))
p("Rule of the pages survey, from analyze_html.js:")
p("  " + (rule2.group(0).strip() if rule2 else "not found"))
p()

wt_json = json.loads(get("page-800680-rev9304851-wikitext.json"))
page = wt_json["query"]["pages"][0]
rev = page["revisions"][0]
wt = rev["slots"]["main"]["content"]
rendered = get("page-800680-rev9304851-rendered.html").decode("utf-8")

for k in sorted((zb - zp) | (zp - zb), key=int):
    n = [r for r in needs if r["sample_rank"] == k][0]
    f = [r for r in flags if r["sample_rank"] == k][0]
    h = [r for r in htmlm if r["sample_rank"] == k][0]
    p(f"Differing page: sample rank {k}, page id {n['page_id']}, title {n['title']}")
    p(f"- balance survey ref_count: {n['ref_count']}")
    p(f"- pages survey no_references: {f['no_references']}; rendered references: {h['references']}; reflist present: {h['reflist_present']}")
    p(f"- Bangla Wikipedia revision fetched: {rev['revid']} ({rev['timestamp']}), page id {page['pageid']}")
    p(f"- ref tags in that wikitext: {len(re.findall(r'<ref[\s>]', wt))}")
    p(f"- sfn/harvnb-style templates in that wikitext: {len(re.findall(r'\{\{\s*(?:sfn|Sfn|harvnb|harv|হাভার্ড)', wt))}")
    p(f"- reflist template in that wikitext: {'yes' if '{{সূত্র তালিকা' in wt else 'no'}")
    ids = sorted(set(re.findall(r'id="(cite_note-[^"]+)"', rendered)))
    p(f"- rendered reference list items (cite_note) in the rendered revision: {len(ids)} ({', '.join(ids)})")
    m = re.search(r'id="cite_ref-([^"]+)"', rendered)
    if m:
        before = rendered[max(0, m.start() - 3000):m.start()]
        p(f"- the reference marker is in an infobox: {'yes' if 'infobox' in before else 'no'}")
    m = re.search(r'class="mw-reference-text[^"]*"[\s\S]*?</li>', rendered)
    if m:
        import html as H
        t = re.sub(r"<style[\s\S]*?</style>", "", m.group(0))
        p("- rendered reference text: " + re.sub(r"\s+", " ", H.unescape(re.sub(r"<[^>]+>", " ", t))).split(">", 1)[-1].strip())
    p("- wikitext of the revision:")
    for line in wt.split("\n"):
        p("    " + line)

Path(sys.argv[1]).write_text("\n".join(out) + "\n", encoding="utf-8")
print(f"Wrote {sys.argv[1]}")
