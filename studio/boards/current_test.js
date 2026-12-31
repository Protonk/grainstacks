import { deepStrictEqual as same, equal, ok, throws } from 'node:assert/strict'
import { current, sources } from './current.js'

Deno.test('a wide drawing crops the same sheet, with centres, reach and bearings in register', () => {
  const full = current(1200, 900), wide = current(960, 540)
  same(full.fans, sources)
  for (const [i, fan] of wide.fans.entries()) {
    const s = sources[i]
    ok(Math.abs(1.25 * fan.x - s.x) < 1e-10)
    ok(Math.abs(1.25 * fan.y + 112.5 - s.y) < 1e-10)
    ok(Math.abs(1.25 * fan.reach - s.reach) < 1e-10)
    equal(fan.heading, s.heading)
    equal(fan.spread, s.spread)
  }
  for (const [x, y] of [[0, 0], [136.5, 248.25], [480, 270], [960, 540]]) {
    const u = 1.25 * x, v = 112.5 + 1.25 * y
    equal(wide.value(x, y), full.value(u, v))
    same(wide.bearing(x, y, 12), full.bearing(u, v, 15))
  }
  throws(() => current(0, 900), RangeError)
  throws(() => current(1200, 900, NaN), RangeError)
})

Deno.test('moving the cloth carries the whole field, including past the edges', () => {
  const a = current(1200, 900), b = current(1200, 900, 98, -44)
  same(b.fans, a.fans.map((f) => ({ ...f, x: f.x + 98, y: f.y - 44 })))
  for (const [x, y] of [[-182, 758], [-46, 71], [391.25, 459.5], [1088, 943]]) {
    equal(b.value(x + 98, y - 44), a.value(x, y))
    same(b.bearing(x + 98, y - 44, 16), a.bearing(x, y, 16))
  }
  // Halfway between samples over the left edge of the cached grid.
  const { value } = a
  equal(value(-160.5, 758), (value(-161, 758) + value(-160, 758)) / 2)
})

Deno.test('the relief leaves quiet spaces and strong tangents across both signs of height', () => {
  const { value, bearing } = current(1200, 900)
  let count = 0, strong = 0, quiet = 0, error = 0, low = 0, high = 0
  for (let y = 5; y < 900; y += 13) {
    for (let x = 6; x < 1200; x += 13) {
      const z = value(x, y), { angle, strength } = bearing(x, y, 4)
      ok(Math.abs(z) <= 1 && strength >= 0 && strength <= 1 && Number.isFinite(angle))
      low = Math.min(low, z)
      high = Math.max(high, z)
      count++
      if (strength < .15) quiet++
      // A reliable tangent should run across a simple central difference.
      const dx = value(x + 2, y) - value(x - 2, y), dy = value(x, y + 2) - value(x, y - 2)
      const slope = Math.hypot(dx, dy)
      if (strength < .7 || slope < .04) continue
      error += Math.abs(dx * Math.cos(angle) + dy * Math.sin(angle)) / slope
      strong++
    }
  }
  ok(low < -.5 && high > .5)
  ok(quiet > count / 20 && strong > count / 5)
  ok(error / strong < .1)
})
