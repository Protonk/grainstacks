import { deepStrictEqual as same, equal, ok, throws } from 'node:assert/strict'
import { balance, cloth, dip, follow, print, wait, wipe } from './brush.js'
import { across, exercise, ready, study } from './crossing.js'

Deno.test('the same approach takes the same charge, regardless of what follows', () => {
  const a = cloth(150, 52, 2), b = structuredClone(a)
  for (const s of [a, b]) dip(s, '5b2495', 14, 24)
  const r = follow(a, [[8, 25], [56, 25]], { trace: true })
  const t = follow(b, [[8, 25], [134, 25]], { trace: true })
  same(r.log, t.log.slice(0, r.log.length))
  equal(r.log[0].change, null)
  ok(t.log.at(-1).deposit < t.log[0].deposit * .01)
  ok(t.log[0].deposit > 0)
  equal(a.account.loaded, b.account.loaded)
  for (let y = 0; y < a.h; y++) {
    const i = y * a.w
    same(a.z.subarray(i, i + 98), b.z.subarray(i, i + 98))
  }
})

Deno.test('a lift follows the observation, and moving the wet ridge moves that lift', () => {
  const runs = exercise()
  const [whole, short, moved] = runs.map((r) => r.record.pass)
  equal(whole.reason, 'end')
  equal(short.reason, 'resistance')
  equal(moved.reason, 'resistance')
  same(short.log, whole.log.slice(0, short.log.length))
  ok(moved.distance > short.distance)
  for (const r of [short, moved]) {
    ok(r.log.at(-1).change >= study.pass.rise)
    ok(r.log.slice(0, -1).every((v) => v.change < study.pass.rise))
    equal(r.end, r.log.at(-1).tick + 2)
  }
  for (const { a, record } of runs) {
    equal(a.time, whole.end)
    ok(Math.abs(record.balance.error) < .001)
    ok(Math.abs(record.balance.transferError) < .001)
    ok(a.z.every((z) => z >= 0 && Number.isFinite(z)))
  }
})

Deno.test('the wet state replays independently including age, burden and charge', () => {
  const a = ready(study), b = structuredClone(a), c = ready(study)
  const run = across(a, study)
  for (const s of [b, c]) {
    same(across(s, study), run)
    same(s.z, a.z)
    same(s.rgb, a.rgb)
    same(s.brush, a.brush)
    same(s.when, a.when)
    same(print(s), print(a))
    same(print(s, 'cast'), print(a, 'cast'))
  }
  const d = ready(study)
  wait(d, 900)
  across(d, study)
  ok(balance(d).picked < balance(a).picked)
})

Deno.test('redipping keeps paint, wiping discards it, and neither is free', () => {
  const a = cloth(40, 20)
  dip(a, '0088dd', 5, 42)
  const pre = balance(a), t = a.time
  dip(a, 'efac28', 5, 32)
  ok(balance(a).held > pre.held && a.brush.tufts[0].b > 60 && a.time > t)
  throws(() => dip(a, 'dddddd', 3))
  const m = balance(a).held
  wipe(a)
  equal(balance(a).held, 0)
  equal(a.account.wasted, m)
  ok(Math.abs(balance(a).error) < 1e-8)
  throws(() => wait(a, -2))
  throws(() => follow(a, [[1, 1], [3, 1]]))
})

Deno.test('only a positive load on the cloth counts as contact', () => {
  throws(() => cloth(-40, -40, -1))
  throws(() => cloth(40, 40, 1, 'blue'))
  const a = cloth(40, 40)
  dip(a, '018580', 8, 20)
  const { log } = follow(a, [[5, 20], [32, 20]], { pressure: .01, trace: true })
  ok(log.some((row) => row.contact < row.swept))
  equal(a.z.filter((z) => z > 0).length, log.reduce((sum, row) => sum + row.contact, 0))
})
