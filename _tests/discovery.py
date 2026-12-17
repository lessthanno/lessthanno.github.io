"""Run from the repository root with python3 _tests/discovery.py."""
import json
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.robotparser import RobotFileParser
from xml.etree import ElementTree

HOST = "https://lessthanno.github.io/"
LANGS = {"en": "", "zh-CN": "zh/", "ja": "ja/", "x-default": ""}
SECTIONS = ("", "cv/", "blog/")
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


robots = RobotFileParser()
robots.parse(Path("robots.txt").read_text().splitlines())
assert set(robots.site_maps()) == {HOST + "sitemap.xml", HOST + "sitemap.txt"}
xml = ElementTree.parse("sitemap.xml").getroot()
text = Path("sitemap.txt").read_text().splitlines()
assert len(xml) == len(text) == len(EXPECTED)
assert {u.findtext("{*}loc") for u in xml} == set(text) == EXPECTED
titles = set()
for node in xml:
    url = node.findtext("{*}loc")
    for agent in ("Googlebot", "bingbot", "OAI-SearchBot"):
        assert robots.can_fetch(agent, url), (agent, url)
    path = url[len(HOST):]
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
    person = d["author"] if section == "blog/" else d["mainEntity"]
    assert person["@id"] == PERSON and "Haozi" in person["alternateName"]
    if not section:
        refs = {l["href"] for l in page.links if l.get("class") == "code-proof"}
        assert len(refs) == 4 and all(re.search(r"/commit/[0-9a-f]{40}$", r) for r in refs)
        assert refs == {e["hasPart"][0]["url"] for e in d["mentions"] if "hasPart" in e}
        assert "Haozi" in html.split("<body")[1]
assert len(titles) == len(EXPECTED)
print("PASS two sitemaps, crawlers, localized metadata, identity and code links")
