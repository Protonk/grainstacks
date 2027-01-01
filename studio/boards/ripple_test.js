import { deepStrictEqual as same, equal, notEqual, ok, throws } from 'node:assert/strict'
import { cloth, dip, follow, print } from './brush.js'
import { fans, height, raise, ring, turn } from './ripple.js'
import taps from './taps.json' with { type: 'json' }

Deno.test('the pool reading keeps both signs, including the trough between the first crests', () => {
  const readings = taps.riseUM
  equal(readings.length, 97)
  equal(readings.at(-1), 0)
  const extrema = []
  for (let i = 1; i < readings.length - 1; i++) {
    if ((readings[i] - readings[i - 1]) * (readings[i + 1] - readings[i]) < 0) {
      const mm = i * taps.stepMM
      extrema.push([mm, ring(mm / 1000)])
    }
  }
  same(extrema, [[125, 3.822], [425, -8.564], [675, 5.118], [925, -2.937], [1175, 1.454], [
    1450,
    -1.366,
  ], [1750, 1.122]])
  equal(ring(3), 0)
  const [f] = fans
  const radius = f.reach * .675
  ok(
    Math.abs(height(f.x, f.y + radius, [f]) - height(f.x + .6 * radius, f.y + .8 * radius, [f])) <
      1e-10,
  )
  equal(height(f.x, 296), 0)
})

Deno.test('with the hand fixed, a trough changes contact and deposition before lighting', () => {
  const a = cloth(480, 330), b = structuredClone(a)
  raise(b, .020)
  same(a.z, b.z)
  same(a.rgb, b.rgb)
  same(a.tooth.subarray(a.w * 296), b.tooth.subarray(b.w * 296))
  const path = [[10, 18], [460, 18]]
  function across(surface) {
    dip(surface, '428bd8', 12, 240)
    return follow(surface, path, { trace: true })
  }
  const first = across(a), second = across(b)
  equal(a.account.loaded, b.account.loaded)
  equal(first.distance, second.distance)
  same(print(a, 'strips'), print(b, 'strips'))
  notEqual(first.log[0].drag, second.log[0].drag)
  notEqual(a.account.deposited, b.account.deposited)
  ok(a.rgb.some((v, i) => v !== b.rgb[i]))
  throws(() => raise(a, NaN))
})

Deno.test('the same short pull can change bearing without growing or moving its middle', () => {
  const path = [[320, 52, .5], [347, 48, 1], [376, 45, .25]]
  const tilted = turn(path, 16, .020)
  same(tilted[1], path[1])
  ok(Math.abs(tilted[0][1] - path[0][1]) > 2)
  for (let i = 1; i < path.length; i++) {
    const d = ([x, y], [u, v]) => Math.hypot(x - u, y - v)
    ok(Math.abs(d(tilted[i - 1], tilted[i]) - d(path[i - 1], path[i])) < 1e-9)
  }
  same(tilted.map((p) => p[2]), path.map((p) => p[2]))
  same(turn(path, 16, 0), path)
  same(turn(path, 16, .020, []), path)
})
