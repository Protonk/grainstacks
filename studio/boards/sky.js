// The same field, looking up. Keep the resting hand of 01 in every sitting.
import { answer, before, order } from './field.js'
import { broken } from './air.js'
import { fans, height, raise, turn } from './ripple.js'
import { balance, print } from './brush.js'
import { png, reduce } from './print.js'
import { digest, write } from './save.js'

const light = .005, strong = .020
export const sittings = {
  '01': { short: false, gain: 0, steer: false },
  '04': { short: true, gain: 0, steer: false },
  '05': { short: true, gain: light, steer: true },
  '06': { short: true, gain: strong, steer: true },
  'cloth': { short: true, gain: light, steer: false },
  'sweep': { short: false, gain: strong, steer: false },
}

export function sit(scale, instruction) {
  const { short, gain, steer } = instruction
  function air(put, original) {
    if (!short) return original(put)
    broken((points, hex, width, opts) => {
      const path = steer && opts.group === 'broken-air' ? turn(points, width, gain) : points
      put(path, hex, width, opts)
    }, original)
  }
  const parent = before(scale, order, air, (a) => raise(a, gain))
  const { a } = answer(parent, '01')
  const sky = parent.passages.slice(0, parent.passages.findIndex((p) => p.group === 'hills'))
  return { a, sky }
}

// Read the pictures only after the brush is up. These two regions include
// the roll, the horizon and the highest branches of the grove.
export function protectedAreas(a, oil) {
  const band = (x, y) => {
    const first = Math.round(x * a.scale), top = Math.round(y * a.scale)
    const data = new Uint8Array(3 * (a.w - first) * (a.h - top))
    for (let j = top; j < a.h; j++) {
      data.set(
        oil.subarray((j * a.w + first) * 3, (j + 1) * a.w * 3),
        (j - top) * (a.w - first) * 3,
      )
    }
    return digest(data)
  }
  return { below340: band(0, 340), rightOf780Below300: band(780, 300) }
}

function plate(dir, name, factor) {
  const instruction = sittings[name]
  const { a, sky } = sit(.6 * factor, instruction)
  const files = []
  const add = (suffix, data, w, h) =>
    files.push(write(dir, name + suffix + '.png', png(data, w, h)))
  const rgb = print(a)
  const control = name === 'cloth' || name === 'sweep'
  const rows = 204 * factor
  const top = (bytes) => reduce(bytes.subarray(0, 3 * a.w * rows), a.w, rows, factor)
  if (!control) {
    add('', reduce(rgb, a.w, a.h, factor), 720, 540)
    if (factor > 1) add('-large', reduce(rgb, a.w, a.h, factor / 2), 1440, 1080)
  }
  add('-sky', top(rgb), 720, 204)
  add('-cast', top(print(a, 'cast')), 720, 204)
  add('-colour', top(print(a, 'colour')), 720, 204)
  const strips = top(print(a, 'strips'))
  const record = {
    name,
    instruction,
    sky,
    finish: a.time,
    balance: balance(a),
    oil: digest(rgb),
    paint: digest(new Uint8Array(a.z.buffer)),
    strips: digest(strips),
    protected: protectedAreas(a, rgb),
    files,
  }
  console.log(name, a.time, 'ticks', a.account.passes, 'passes')
  return record
}

function profile(dir) {
  // A key to the two centres. This image never enters the painter.
  const data = new Uint8ClampedArray(720 * 204 * 3)
  for (let i = 0; i < data.length / 3; i++) {
    const h = height((i % 720 + .5) / .6, (Math.floor(i / 720) + .5) / .6)
    data.fill(128 + 14 * h, 3 * i, 3 * i + 3)
  }
  return write(dir, 'guide.png', png(data, 720, 204))
}

if (import.meta.main) {
  const [dir = 'work/sky', size = 'fine', ...choice] = Deno.args
  const factor = { fine: 4, proof: 2, coarse: 1 }[size]
  const names = choice.length ? choice : Object.keys(sittings)
  if (!Number.isInteger(factor) || names.some((n) => !Object.hasOwn(sittings, n))) {
    throw Error('Use a folder, fine / proof / coarse, then optional sitting names')
  }
  const start = performance.now()
  const records = names.map((name) => plate(dir, name, factor))
  const key = {
    size,
    width: 720 * factor,
    height: 540 * factor,
    hand: '01',
    fans,
    guide: profile(dir),
    records,
  }
  write(dir, 'sky.json', new TextEncoder().encode(JSON.stringify(key, null, 2) + '\n'))
  console.log(((performance.now() - start) / 1000).toFixed(2), 'seconds')
}
