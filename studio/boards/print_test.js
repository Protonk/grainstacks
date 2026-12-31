import { deepStrictEqual, equal, throws } from 'node:assert/strict'
import { crc32, inflateSync } from 'node:zlib'
import { png, reduce } from './print.js'

Deno.test('RGB print carries its dimensions, colour space and every channel across row breaks', () => {
  const rgb = Uint8ClampedArray.of(255, 3, 8, 0, 9, 255, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12)
  const bytes = png(rgb, 3, 2)
  deepStrictEqual(bytes, png(new Uint8Array(rgb), 3, 2))
  deepStrictEqual([...bytes.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10])
  const view = new DataView(bytes.buffer)
  let at = 8
  function chunk(tag) {
    const end = at + 8 + view.getUint32(at)
    equal(new TextDecoder().decode(bytes.subarray(at + 4, at + 8)), tag)
    equal(crc32(bytes.subarray(at + 4, end)), view.getUint32(end))
    const data = bytes.subarray(at + 8, end)
    at = end + 4
    return data
  }
  deepStrictEqual([...chunk('IHDR')], [0, 0, 0, 3, 0, 0, 0, 2, 8, 2, 0, 0, 0])
  deepStrictEqual([...chunk('sRGB')], [0])
  const scan = inflateSync(chunk('IDAT'))
  equal(scan.length, 20)
  for (let row = 0; row < 2; row++) {
    const start = 10 * row
    equal(scan[start], 1)
    const line = scan.subarray(start + 1, start + 10)
    for (let i = 3; i < line.length; i++) line[i] += line[i - 3]
    deepStrictEqual([...line], [...rgb.subarray(9 * row, 9 * row + 9)])
  }
  equal(chunk('IEND').length, 0)
  equal(at, bytes.length)
})

Deno.test('reduction averages light in whole squares, keeping the last column and row', () => {
  const top = [255, 255, 255, 0, 0, 255, 3, 2, 3, 9, 8, 7]
  const bottom = [0, 255, 255, 0, 0, 0, 3, 2, 3, 9, 8, 7]
  const rgb = new Uint8Array([...top, ...bottom])
  deepStrictEqual([...reduce(rgb, 4, 2, 2)], [137, 188, 225, 6, 5, 5])
  const clamped = new Uint8ClampedArray(rgb)
  deepStrictEqual([...reduce(clamped, 2, 4, 2)], [137, 137, 188, 3, 137, 137])
  deepStrictEqual(reduce(clamped, 4, 2, 1), rgb)
})

Deno.test('a malformed print or fractional block fails before encoding', () => {
  const rgb = new Uint8Array(3 * 4 * 2)
  for (const fn of [png, reduce]) {
    throws(() => fn([...rgb], 4, 2, 1), TypeError)
    throws(() => fn(rgb, 2.5, 3.2, 1), RangeError)
    throws(() => fn(rgb, 4, 1, 1), RangeError)
    throws(() => fn(new Uint8Array(), 0, 2, 1), RangeError)
  }
  for (const factor of [-1, 0, .5, 3, 4]) throws(() => reduce(rgb, 4, 2, factor), RangeError)
})
