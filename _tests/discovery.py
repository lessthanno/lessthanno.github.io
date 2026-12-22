"""Run python3 _tests/discovery.py from the root.

Use --history in a full clone to flag pages changed after their sitemap date.
Use --live after publishing to verify what is actually served, without redirects.
"""
import argparse
import json
import re
import subprocess
from datetime import date
from html.parser import HTMLParser
from pathlib import Path
from urllib.request import HTTPRedirectHandler, build_opener
from urllib.robotparser import RobotFileParser
from xml.etree import ElementTree

HOST = "https://lessthanno.github.io/"
LANGS = {"en": "", "zh-CN": "zh/", "ja": "ja/", "x-default": ""}
CASES = ("work/x-agent/", "work/tavi/", "work/xerpaai/", "work/morning-tab/", "work/xpense/")
SECTIONS = ("", "cv/", "blog/") + CASES
EXPECTED = {HOST + prefix + page for prefix in LANGS.values() for page in SECTIONS}
PERSON = HOST + "#zihao-xiao"


class Page(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.links = []
        self.meta = {}
        self.feed(source)
        self.graph = json.loads(re.search(
            r'<script type="application/ld\+json">(.*?)</script>', source, re.S
        )[1])

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in ("a", "link"):
            self.links.append(a)
        if tag == "meta":
            self.meta[a.get("name") or a.get("property")] = a.get("content", "")


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def check_live():
    client = build_opener(NoRedirect)
    for path, mime in [('robots.txt', 'text/plain'), ('sitemap.txt', 'text/plain'),
                       ('sitemap.xml', 'application/xml')]:
        with client.open(HOST + path, timeout=20) as response:
            assert response.status == 200, path
            assert response.headers.get_content_type() == mime, path
            assert response.read() == Path(path).read_bytes(), f"Stale public file: {path}"
    for url in sorted(EXPECTED):
        with client.open(url, timeout=20) as response:
            assert response.status == 200, url
            assert 'noindex' not in response.headers.get('X-Robots-Tag', '').lower(), url
            assert response.read() == Path(url[len(HOST):] + 'index.html').read_bytes(), url
    print('PASS public robots, both sitemaps and all canonical pages match this checkout')


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--history', action='store_true')
parser.add_argument('--live', action='store_true')
options = parser.parse_args()
robots = RobotFileParser()
robots.parse(Path("robots.txt").read_text().splitlines())
for path in ('sitemap.xml', 'sitemap.txt'):
    assert robots.can_fetch('Googlebot', HOST + path), path
assert set(robots.site_maps()) == {HOST + "sitemap.xml", HOST + "sitemap.txt"}
xml = ElementTree.parse("sitemap.xml").getroot()
text = Path("sitemap.txt").read_text().splitlines()
assert len(xml) == len(text) == len(EXPECTED)
assert {u.findtext("{*}loc") for u in xml} == set(text) == EXPECTED
titles = set()
profile_links = Page(Path("index.html").read_text()).graph["mainEntity"]["sameAs"]
for node in xml:
    url = node.findtext("{*}loc")
    for agent in ("Googlebot", "bingbot", "OAI-SearchBot"):
        assert robots.can_fetch(agent, url), (agent, url)
    path = url[len(HOST):]
    modified = date.fromisoformat(node.findtext("{*}lastmod"))
    if options.history:
        # Ignore script-only releases. Review substantive text edits before publishing.
        changed = subprocess.check_output([
            'git', 'log', '-1', '--format=%cs', '-G', '<(p|h[1-6]|li|summary|dd|dt|article)( |>)',
            '--', path + 'index.html'
        ], text=True).strip()
        assert changed and modified >= date.fromisoformat(changed), (url, modified, changed)
    section = next((p for p in SECTIONS if p and path.endswith(p)), "")
    html = Path(path + "index.html").read_text()
    page = Page(html)
    d = page.graph
    assert "noindex" not in page.meta.get("robots", "").lower()
    assert d["url"] == url
    assert [l["href"] for l in page.links if l.get("rel") == "canonical"] == [url]
    expected = {k: HOST + v + section for k, v in LANGS.items()}
    assert {e.get("hreflang"): e.get("href") for e in node.findall("{*}link")} == expected
    assert {l["hreflang"]: l["href"] for l in page.links
            if l.get("hreflang") and l.get("rel") == "alternate"} == expected
    for key, field in [("title", "name"), ("description", "description")]:
        assert d[field] == page.meta["og:" + key] == page.meta["twitter:" + key], url
    titles.add(d["name"])
    person = d["author"] if section == "blog/" or section in CASES else d["mainEntity"]
    assert person["@id"] == PERSON and "Haozi" in person["alternateName"]
    assert person["jobTitle"] == "AI Agent Tech Lead" and person["name"] == "Zihao Xiao", url
    assert set(person["sameAs"]) == set(profile_links), url
    assert "Haozi" in html.split("<body")[1], url
    base = "/" + (path[:-len(section)] if section else path)
    destinations = {a["href"] for a in page.links if not a.get("rel") and "href" in a}
    if section in CASES:
        assert d["@type"] == "TechArticle" and d["inLanguage"] in LANGS, url
        assert d["citation"] and set(d["citation"]) <= destinations, url
        assert Path(d["image"][len(HOST):]).is_file(), url
        assert {a["hreflang"]: HOST + a["href"][1:] for a in page.links
                if "hreflang" in a and not a.get("rel")} == {k: v for k,v in expected.items() if k != "x-default"}, url
        assert base + "cv/#roles" in destinations and base + "#results" in destinations
        if section == "work/morning-tab/":
            assert 'id="tests"' in html and 'npm run check' in html
            revision = re.search(r'git checkout --detach ([a-f0-9]{40})', html)[1]
            assert all(any(f"/blob/{revision}/test/{test}.test.mjs#" in link
                           for link in d["citation"]) for test in ("contracts", "protocol"))
        assert any(base + case in destinations for case in CASES if case != section)
    if section in ("", "cv/"):
        assert {base + case for case in CASES} <= destinations, url
        assert {HOST + base[1:] + case for case in CASES} <= {m.get("subjectOf", {}).get("url") if m.get("name") in ("Morning Tab", "Xpense") else m.get("url") for m in d["mentions"]}, url
        for project in d["mentions"]:
            if project.get("codeRepository", "").startswith("https://github.com/lessthanno/"):
                assert project["author"]["@id"] == PERSON
            if project.get("name") == "Xpense":
                assert project["contributor"]["@id"] == PERSON and "author" not in project
        assert "https://cryptorank.io/persons/zihao-xiao" in destinations
        anchors = [a["href"] for a in page.links if a.get("class") == "role-case"]
        assert anchors == ["#xerpaai", "#x-agent", "#tavi"], url
        for anchor in anchors:
            assert html.count(f'id="{anchor[1:]}"') == 1, (url, anchor)
    if not section:
        refs = {l["href"] for l in page.links if l.get("class") == "code-proof"}
        assert len(refs) == 4 and all(re.search(r"/commit/[0-9a-f]{40}$", r) for r in refs)
        assert refs == {e["hasPart"][0]["url"] for e in d["mentions"] if "hasPart" in e}
        assert "Zihao Xiao (Haozi) · 肖子浩" in html.split("<body")[1]
assert len(titles) == len(EXPECTED)
print("PASS two sitemaps, crawlers, localized metadata, identity and code links")
if options.live:
    check_live()
