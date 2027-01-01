import { deepEqual, doesNotMatch, equal, ok } from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { inflateSync } from 'node:zlib'
import { digest } from '../studio/boards/save.js'
import { names, receipt, sizes } from '../studio/gallery.js'

const root = 'work/pages/'
const pages = [
  'index.html',
  'paintings/index.html',
  'look.html',
  'studio/index.html',
  'studio/sources.html',
]
const base = new URL('https://protonk.github.io/grainstacks/')

Deno.test('every local link resolves in the staged gallery, including responsive prints', () => {
  for (const page of pages) {
    const html = Deno.readTextFileSync(root + page)
    const targets = [...html.matchAll(/(?:href|src|property="og:image" content)="([^"]+)"/g)]
      .map((m) => m[1]).filter((v) => !v.includes(' ') && !v.startsWith('#'))
    for (const [, list] of html.matchAll(/srcset="([^"]+)"/g)) {
      for (const entry of list.split(',')) targets.push(entry.trim().split(' ')[0])
    }
    for (const href of targets) {
      const url = new URL(href, new URL(page, base))
      if (url.origin !== base.origin) continue
      ok(url.pathname.startsWith(base.pathname), href)
      ok(Deno.statSync(root + url.pathname.slice(base.pathname.length)).isFile, page + ' ' + href)
    }
    if (page !== 'look.html') doesNotMatch(html, /<script\b/i)
    doesNotMatch(html, /<(?:audio|video|iframe|embed)\b/i)
  }
})

Deno.test('the viewer and guides belong to the current edition', () => {
  const files = [...pages, 'look.js', 'style.css'].map((p) => root + p)
  for (const file of [...files, 'README.md', 'studio/README.md', 'studio/boards/README.md']) {
    doesNotMatch(
      Deno.readTextFileSync(file),
      /\bmusic(?:al|ians?)?\b|[?]touches|studio\/(?:band|duet|other|score)\.js|The Other Side|Mode Collapse/i,
    )
  }
  const shelf = Deno.readTextFileSync(root + 'paintings/index.html')
  for (const name of names) ok(shelf.includes('plates/' + name + '-large.png'))
})

// Read the studio's 8-bit sRGB, Sub-filtered rows back out of a full plate.
function pixels(png, w, h) {
  const bytes = new DataView(png.buffer, png.byteOffset, png.byteLength)
  const data = []
  for (let start = 8; start < png.length;) {
    const length = bytes.getUint32(start)
    const tag = String.fromCharCode(...png.subarray(start + 4, start + 8))
    if (tag === 'IDAT') data.push(png.subarray(start + 8, start + 8 + length))
    start += length + 12
  }
  const rows = inflateSync(Buffer.concat(data))
  const stride = w * 3, rgb = new Uint8Array(stride * h)
  equal(rows.length, (stride + 1) * h)
  for (let y = 0; y < h; y++) {
    let i = y * (stride + 1)
    equal(rows[i++], 1)
    const first = y * stride
    for (let j = first; j < first + stride; j++) {
      rgb[j] = rows[i++] + (j < first + 3 ? 0 : rgb[j - 3])
    }
  }
  return rgb
}

for (const name of names) {
  Deno.test(name + ' keeps the reviewed oil at full size and a neutral plaster cast', () => {
    const record = receipt(name)
    for (const [part, [w, h]] of Object.entries(sizes)) {
      const file = name + part + '.png', png = Deno.readFileSync(root + 'plates/' + file)
      const d = new DataView(png.buffer, png.byteOffset, png.byteLength)
      deepEqual([d.getUint32(16), d.getUint32(20)], [w, h])
      deepEqual([...png.subarray(24, 29)], [8, 2, 0, 0, 0])
      equal(String.fromCharCode(...png.subarray(37, 41)), 'sRGB')
      if (part === '-oil') equal(digest(pixels(png, w, h)), record.oil)
      else if (part === '-plaster') {
        const rgb = pixels(png, w, h)
        for (let i = 0; i < rgb.length; i += 3) {
          if (rgb[i] !== rgb[i + 1] || rgb[i] !== rgb[i + 2]) throw Error('Tint at sample ' + i / 3)
        }
      } else equal(digest(png), record.files.find((f) => f.name === file).sha256)
    }
  })
}
