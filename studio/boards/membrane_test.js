import { deepEqual, equal, ok, throws } from 'node:assert/strict'
import { balance, cloth, stroke, wait, wipe } from './brush.js'
import { feel, linen, sink, stores, stretch } from './membrane.js'
import { paint } from './painting.js'
import { orders } from './orders.js'

function stripe(scale) {
  const a = cloth(64, 32, scale)
  stretch(a)
  stroke(a, [[22, 2], [22, 29]], 'fe140f', 12, { load: 13, body: .78 })
  wipe(a)
  return a
}

function check(a) {
  const b = balance(a)
  ok(Math.abs(b.error) < .0002)
  ok(Math.abs(b.transferError) < .0002)
  const { inside, returned, drawn, wet, capacity } = b.pores
  ok(Math.abs(drawn - returned - inside) < .000001)
  ok(0 < wet && wet <= inside && inside < capacity)
  const p = a.pores
  for (let i = 0; i < p.stored.length; i++) {
    ok(p.wet[i] >= 0 && p.wet[i] <= p.stored[i] && p.stored[i] <= p.room[i])
  }
}

Deno.test('a dry pore keeps paint below the surface, a fresh one returns its own colour', () => {
  const wet = stripe(2), dry = structuredClone(wet)
  wait(dry, 30 * linen.life)
  const i = 2 * 22 + 2 * 15 * wet.w
  const test = (a) => {
    const hair = { m: .02, r: 0, g: 0, b: 255 }
    const old = a.z[i]
    const before = stores(a)
    const c = feel(a, hair, i, old, 1)
    ok(c)
    return { hair, before, after: stores(a), c }
  }
  const w = test(wet), d = test(dry)
  equal(w.before.inside, d.before.inside)
  ok(w.hair.r > 1 && w.hair.r > w.hair.g && w.hair.b < 255)
  ok(d.hair.r < .000001)
  ok(w.after.inside < d.after.inside)
  ok(w.c.damp > d.c.damp)
  // A fresh blue deposit cannot restore the old red to the mobile store.
  sink(dry, { r: 0, g: 0, b: 255 }, d.c, .12)
  ok(test(dry).hair.r < .000001)
})

Deno.test('a ridge shuts only the contact underneath it, reopening as the paint lifts', () => {
  const a = stripe(2), i = 44 + 30 * a.w
  const q = { m: 1, r: 0, g: 0, b: 255 }
  const before = stores(a)
  equal(feel(a, q, i, linen.seal, 1), null)
  deepEqual(stores(a), { ...before, blocked: before.blocked + 1 })
  equal(q.m, 1)
  const c = feel(a, q, i, linen.seal / 2, 1)
  equal(c.open, .25)
  ok(q.m > 1)
  throws(() => stretch(a), /fresh support/)
})

Deno.test('paint balances after a crossing and a restart at each print scale', () => {
  for (const scale of [.6, 1.2, 2.4, 4]) {
    const a = stripe(scale), b = structuredClone(a)
    check(a)
    for (const paper of [a, b]) {
      stroke(paper, [[3, 16], [62, 16]], '2463cc', 7, { load: 8 })
      check(paper)
    }
    deepEqual(a, b)
  }
})

Deno.test('the sealed copy follows every lift at the same expenditure', () => {
  function crossing(put) {
    put([[52, 1], [52, 75]], 'ab2941', 20, { group: 'bank', body: 3 })
    put([[2, 40], [97, 40]], '1da6c7', 10, { group: 'line', rise: .07 })
  }
  const study = { ...orders.veil, turn: 0, size: [100, 78], layers: [] }
  const { a, account, control } = paint(study, crossing, 2, { compare: true })
  ok(account.lifts > 0)
  equal(a.time, control.time)
  equal(a.account.loaded, control.account.loaded)
  deepEqual(a.owner, control.owner)
  ok(a.z.some((v, i) => v !== control.z[i]))
  check(a)
})
