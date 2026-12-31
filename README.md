# Grainstacks

## Storyboards

[**Three sittings**](trio/README.md) · [Inside the cloth](trio/key.md#inside-the-cloth) ·
[Print the trio](studio/boards/) · [Two skies](review/sky/) · [The foot of the roll](review/)

| [Milk](trio/prints/veil-large.png) | [The turn](trio/prints/broken-large.png) | [The long way home](trio/prints/flat-large.png) |
| --- | --- | --- |
| [![First sitting](trio/prints/veil.png)](trio/prints/veil-large.png) | [![Second sitting](trio/prints/broken.png)](trio/prints/broken-large.png) | [![Third sitting](trio/prints/flat.png)](trio/prints/flat-large.png) |

The brush follows interrupted rings across sky, field and straw. At a change of colour it
can shorten the stroke. A little of each dip can find its way into the weave.

## The first edition

_Three paintings in oil._

[![The long way home](site/plates/3.jpg)](https://protonk.github.io/grainstacks/)

[**I · Milk**](site/plates/1oil.jpg) · [**II · The turn**](site/plates/2oil.jpg) ·
[**III · The long way home**](site/plates/3oil.jpg)

One harvested field in the south of France. The place is invented. The oil is simulated. The
pictures are finished.

## Visit

[Visit Grainstacks](https://protonk.github.io/grainstacks/) ·
[See the paintings together](https://protonk.github.io/grainstacks/paintings/)

For a local visit, serve the site from this checkout.

```sh
python3 -m http.server 8617 --bind 127.0.0.1 --directory site
```

[The paintings](http://127.0.0.1:8617/paintings/) ·
[At the turn](http://127.0.0.1:8617/look.html?work=2) ·
[Plaster](http://127.0.0.1:8617/look.html?work=2&cast) · [Sittings](http://127.0.0.1:8617/studio/) ·
[Looking books](http://127.0.0.1:8617/studio/sources.html) ·
[Touches](http://127.0.0.1:8617/?touches)

Tap the painting, drag or pinch. Switch with 1, 2 and 3. The centre and enlargement stay put. The
1:1 view gives each image pixel one CSS pixel. Each plate is a 3600 × 2700 sRGB JPEG with its
profile embedded. The front room uses smaller prints. No painter or musician runs during a visit.

## Work

[The instrument and the language](studio/README.md) · [Three declarations](studio/fixtures.js) ·
[Pinned sources](studio/revisions) · [Credits and terms](NOTICE.md)

Deno 2 runs the studio without packages. Python and Pillow print the plates. A small proof takes
much less time than a full sitting.

```sh
deno task test
python3 tests/plates.py
deno task tuning
deno task rods
deno run -W=work studio/paint.js 1 2 work
python3 studio/press.py 1 2 work
```

For the full set use `3 123 work` in both commands. Allow several minutes and several hundred MB of
scratch space. Inspect the oils and casts in `work/` before reading the JSON accounts. Nothing
republishes them automatically. The scale changes the actual sampling and contact, so a small proof
can differ from a reduction of the full picture. The plates here used Deno 2.9.10 and Pillow 12.3.0
on Apple silicon. [Checksums](studio/plates.sha256) cover the published files.

To repeat the exchange with an actual Mode Collapse musician, restore the five research checkouts
with `sh studio/neighbors.sh` and run `deno task guest` with Python 3.12 or later. A pulso’s motion
calculation is already here. For browser checks, serve the site on port 8235 instead and run
`node tests/browser.cjs` with Playwright and its WebKit build installed.
