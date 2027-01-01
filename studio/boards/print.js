import { crc32, deflateSync } from 'node:zlib'

function check(rgb, w, h) {
  if (!(rgb instanceof Uint8Array || rgb instanceof Uint8ClampedArray)) {
    throw new TypeError('Expected RGB bytes')
  }
  if (
    ![w, h].every((n) => Number.isInteger(n) && n > 0 && n <= 0x7fffffff) ||
    rgb.length !== 3 * w * h
  ) throw new RangeError('Expected three bytes per pixel')
}

// 8-bit sRGB, top row first. PNG Sub differences are between like channels.
export function png(rgb, w, h) {
  check(rgb, w, h)
  const stride = 3 * w
  const scan = new Uint8Array(rgb.length + h)
  for (let i = 0, j = 0; i < rgb.length;) {
    scan[j++] = 1
    const end = i + stride
    for (let c = 0; c < 3; c++) scan[j++] = rgb[i++]
    for (; i < end; i++) scan[j++] = rgb[i] - rgb[i - 3]
  }
  const header = new Uint8Array(13)
  const dimensions = new DataView(header.buffer)
  dimensions.setUint32(0, w)
  dimensions.setUint32(4, h)
  header.set([8, 2], 8)
  const chunks = [
    ['IHDR', header],
    ['sRGB', Uint8Array.of(0)],
    ['IDAT', deflateSync(scan)],
    ['IEND', new Uint8Array()],
  ]
  const out = new Uint8Array(chunks.reduce((size, [, data]) => size + 12 + data.length, 8))
  const view = new DataView(out.buffer)
  out.set([137, 80, 78, 71, 13, 10, 26, 10])
  let at = 8
  for (const [tag, data] of chunks) {
    view.setUint32(at, data.length)
    out.set(new TextEncoder().encode(tag), at + 4)
    out.set(data, at + 8)
    const end = at + 8 + data.length
    view.setUint32(end, crc32(out.subarray(at + 4, end)))
    at = end + 4
  }
  return out
}

const light = Float64Array.from({ length: 256 }, (_, i) => {
  const x = i / 255
  return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4
})

function srgb(x) {
  return Math.round(255 * (x <= .0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - .055))
}

// Average each square of the finished print in linear light.
export function reduce(rgb, w, h, factor) {
  check(rgb, w, h)
  if (!Number.isInteger(factor) || factor < 1 || w % factor || h % factor) {
    throw new RangeError('Reduction must divide both dimensions')
  }
  if (factor === 1) return new Uint8Array(rgb)
  const area = factor * factor
  const out = new Uint8Array(rgb.length / area)
  let i = 0
  for (let y = 0; y < h; y += factor) {
    for (let x = 0; x < w; x += factor) {
      let r = 0, g = 0, b = 0
      for (let row = y; row < y + factor; row++) {
        let j = 3 * (row * w + x)
        const end = j + 3 * factor
        while (j < end) {
          r += light[rgb[j++]]
          g += light[rgb[j++]]
          b += light[rgb[j++]]
        }
      }
      out[i++] = srgb(r / area)
      out[i++] = srgb(g / area)
      out[i++] = srgb(b / area)
    }
  }
  return out
}
