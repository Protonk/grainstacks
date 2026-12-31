"""Measure changes to a complete sitting before printing (Pillow)."""
import json
from pathlib import Path
import sys

from PIL import Image, ImageChops, ImageStat

root = Path(sys.argv[1])
reference = root / 'ordinary'
scale = json.loads((reference / '2.json').read_text())['scale']
size = (int(1200 * scale), int(900 * scale))


def read(folder, kind):
    return Image.frombytes("RGB", size, (folder / f"2{kind}.rgb").read_bytes())


def difference(a, b):
    levels = []
    for divisor in (1, 4, 16):
        dims = tuple(n // divisor for n in size)
        reduced = [x.resize(dims, Image.Resampling.BOX) for x in (a, b)]
        mean = ImageStat.Stat(ImageChops.difference(*reduced)).mean
        levels.append(round(sum(mean) / 3, 3))
    return levels


oil, cast = read(reference, 'oil'), read(reference, 'cast')
results = {}
for path in sorted(root.glob("*/2.json")):
    d = json.loads(path.read_text())
    assert d["scale"] == scale
    results[path.parent.name] = dict(
        oil=difference(oil, read(path.parent, 'oil')),
        plaster=difference(cast, read(path.parent, 'cast')),
        started=d["strokes"], stopped=d["stoppedLooking"], missed=d["missed"],
        work=d["spent"], assistance=d["ledger"]["help"],
    )
results["strips"] = dict(oil=difference(oil, read(reference, 'strip')))
print(json.dumps(dict(size=size, trials=results), indent=2))
