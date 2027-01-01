# The studio

[The oils](../trio/) · [Inside the cloth](../trio/key.md#inside-the-cloth) ·
[The drawing and the brush](boards/)

Deno 2.9.10 on Apple silicon made the prints. Run the commands from the repository root.

## Paint

```sh
deno task trio work/trial proof broken
deno task trio
deno task follow broken 15755
deno task check-trio
```

The first command makes a small proof of _The turn_. The second paints all three at full resolution
and writes the review prints to `work/trio/`. The third follows one pass across the white wall. The
fourth runs the brush tests and repeats the fine sittings, the moved sheet and a brush reading. See
[the working notes](boards/) for the controls, print sizes, costs and limits.

## Hang a set

```sh
deno task plates
deno task test
```

For a new edition, look at the fine prints first. When you choose the paintings, put the matching
prints and accounts together in [trio/prints](../trio/prints/). [The press](gallery.js) repeats each
sitting and checks the full oil, height and cloth against its account. It writes the 2880 × 2160
oils and casts, two sizes of gallery print, a small cast and a view inside each cloth to
[site/plates](../site/plates/). It also replaces the [PNG checksums](gallery.sha256).

## Visit

```sh
deno task pages
python3 -m http.server 8617 --bind 127.0.0.1 --directory work/pages
```

[Pages](pages.js) stages the gallery from the saved files. The same step runs in `deno task test`
before publishing. It checks the prints against the review records and admits only the listed files.
An unexpected file in `work/pages/` stops the build. The [gallery tests](../tests/gallery_test.js)
check the links, print sizes, full oil samples and casts. The [browser checks](../tests/browser.cjs)
also visit the paintings on a narrow screen and compare a detail at the same magnification across
the set. With Playwright and its WebKit browser installed, run `node tests/browser.cjs` while the
local server is running.

[Credits and terms](../NOTICE.md)
