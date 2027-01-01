import { deepStrictEqual as same, equal, ok, throws } from 'node:assert/strict'
import { balance, print } from './brush.js'
import { answer, before, order } from './field.js'

Deno.test('the three hands get the same wet field, last dip and time', () => {
  const parent = before(.6)
  const original = structuredClone(parent.a)
  const rest = answer(parent, '01')
  const whole = answer(parent, '02')
  const feel = answer(parent, '03')
  same(parent.a, original)
  equal(rest.pass, null)
  same(rest.a, { ...original, time: original.time + order.last.slot })
  for (const { a } of [rest, whole, feel]) {
    const b = balance(a)
    equal(a.time, rest.a.time)
    equal(b.loaded, original.account.loaded)
    equal(b.wasted, original.account.wasted)
    ok(Math.abs(b.error) < .1 && Math.abs(b.transferError) < .1)
  }
  equal(whole.pass.reason, 'end')
  same(feel.pass.log, whole.pass.log.slice(0, feel.pass.log.length))
  // At one sample per viewing pixel the decision can differ from a reduction.
  equal(feel.pass.reason, 'resistance')
  ok(feel.pass.log.at(-1).change >= order.last.rise)
  ok(feel.pass.distance < whole.pass.distance)
  same(answer(before(.6), '03'), feel)
})

Deno.test('only the foot changes in the whole print, including light off the relief', () => {
  const parent = before(.6)
  const whole = answer(parent, '02')
  const start = print(parent.a), end = print(whole.a)
  const { w, scale } = whole.a
  let changed = 0
  for (let i = 0; i < end.length; i++) {
    if (end[i] === start[i]) continue
    const j = Math.floor(i / 3), x = j % w / scale, y = Math.floor(j / w) / scale
    ok(x >= 300 && x < 600 && y >= 650 && y < 790)
    changed++
  }
  ok(changed > 0)
  equal(whole.pass.id, parent.passages.at(-1).last + 1)
  equal(whole.pass.log[0].change, null)
  ok(whole.pass.log[0].deposit > 0)
})

Deno.test('a refused return leaves the wet parent available', () => {
  const parent = before(.6)
  const a = structuredClone(parent.a)
  throws(() => answer(parent, '04'), /Unknown return/)
  const study = { ...order, last: { ...order.last, slot: 1 } }
  throws(() => answer({ ...parent, study }, '02'), /exceeds its slot/)
  same(parent.a, a)
})
