from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse, unquote
from urllib.request import Request, urlopen
from urllib.error import HTTPError
import json

ROOT = Path(__file__).resolve().parents[2]
BASE = 'http://127.0.0.1:8769'

class Page(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.tags = []
        self.feed(text)
    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs), self.getpos()[0]))

pages = {}
for file in sorted(ROOT.rglob('*.html')):
    if any(part in ['.git', 'plans'] for part in file.relative_to(ROOT).parts):
        continue
    route = '/' + str(file.relative_to(ROOT)).removesuffix('index.html')
    with urlopen(BASE + route) as response:
        assert response.status == 200
        pages[route] = (file, Page(response.read().decode()))

missing = []
broken_links = []
referenced_media = set()
for route, (file, page) in pages.items():
    counts = Counter(tag for tag, _, _ in page.tags)
    assert counts['h1'] == 1 and counts['main'] == 1
    ids = [attrs['id'] for _, attrs, _ in page.tags if 'id' in attrs]
    assert not [value for value, count in Counter(ids).items() if count > 1]
    labels = {attrs.get('for') for tag, attrs, _ in page.tags if tag == 'label'}
    for tag, attrs, line in page.tags:
        if tag in ['input', 'textarea', 'select']:
            assert attrs.get('id') in labels, (file, line, 'label')
        if tag == 'img':
            assert 'alt' in attrs, (file, line, 'alt')
        if tag in ['img', 'source', 'script', 'link']:
            src = attrs.get('src') or attrs.get('href', '')
            if src.startswith('/'):
                local = ROOT / unquote(urlparse(src).path).lstrip('/')
                try:
                    with urlopen(Request(BASE + src, method='HEAD')) as response:
                        assert response.status == 200
                except HTTPError as error:
                    missing.append({'page': route, 'line': line, 'url': src, 'status': error.code})
                if local.is_file() and tag in ['img', 'source']:
                    referenced_media.add(local)
        if tag == 'a' and attrs.get('href', '').startswith(('/', '#')):
            href = urlparse(attrs['href'])
            destination = href.path or route
            target = pages.get(destination)
            if not target:
                broken_links.append((route, line, attrs['href']))
            elif href.fragment and href.fragment not in [a.get('id') for _, a, _ in target[1].tags]:
                broken_links.append((route, line, attrs['href']))
    print(f'PASS structure/labels/alt/unique IDs: {route}')

print('MISSING MEDIA HTTP', json.dumps(missing, ensure_ascii=False))
print('BROKEN INTERNAL LINKS', json.dumps(broken_links, ensure_ascii=False))
print('Referenced media, unique MiB', round(sum(p.stat().st_size for p in referenced_media)/1024**2, 2))
print('NOTE: HTTP and source checks only; no rendered viewport, browser console, video decoding, or external Maps test.')
