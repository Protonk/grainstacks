"""Check the gallery, its profile and relative links without a server."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse
from PIL import Image

site = Path(__file__).resolve().parents[1] / 'site'


class Links(HTMLParser):
    def handle_starttag(self, tag, attrs):
        for attr, value in attrs:
            if attr in ('href', 'src'):
                url = urlparse(value)
                if not url.scheme:
                    assert (page.parent / url.path).exists(), (page, value)


for page in site.rglob('*.html'):
    Links().feed(page.read_text())
for work in '123':
    for kind in ('', 'oil', 'cast'):
        with Image.open(site / 'plates' / f'{work}{kind}.jpg') as plate:
            assert plate.size == ((3600, 2700) if kind else (1440, 1080))
            assert plate.info['icc_profile'][16:20] == b'RGB '
            plate.load()
            if kind == 'cast':
                r, g, b = plate.split()
                assert r.tobytes() == g.tobytes() == b.tobytes()
print('All nine prints, profiles, neutral casts and relative links passed')
