"""Verify the legacy URLs while the new website runs on the organization domain."""
from pathlib import Path
from xml.etree import ElementTree

old = "https://lessthanno.github.io/"
new = "https://xiaozihao.github.io/"
urls = Path("sitemap.txt").read_text().splitlines()
assert len(set(urls)) == len(urls) == 24
assert {n.findtext("{*}loc") for n in ElementTree.parse("sitemap.xml").getroot()} == set(urls)
for url in urls:
    assert url.startswith(old) and Path(url[len(old):] + "index.html").is_file()
pages = list(Path(".").rglob("index.html"))
assert len(pages) == 30
for page in pages:
    path = str(page)[:-len("index.html")]
    target = new + {"en/": "", "en/blog/": "blog/"}.get(path, path)
    s = page.read_text()
    assert f'<link rel="canonical" href="{target}">' in s
    assert f'location.replace("{target}" + location.search + location.hash)' in s
    assert f'<meta http-equiv="refresh" content="0; url={target}">' in s
    assert f'<a href="{target}">' in s
for lang in ("", "en/", "zh/", "ja/"):
    assert Path(lang + "resume.pdf").read_bytes().startswith(b"%PDF-")
print("PASS", len(pages), "redirects, legacy discovery and four PDF routes")
