import { advance, compare, example, join } from '../site/studio/join.js'
import {
  balance,
  energy,
  frames,
  pluck,
  relocate,
  shape,
  transmit,
  wall,
  withdraw,
} from '../site/studio/wall.js'
import { cloth, plate, prime } from '../site/studio/wet.js'
import { crossing, pulse } from '../studio/bench.js'
function assert(ok, message = 'check failed') {
  if (!ok) throw Error(message)
}
function near(a, b, eps = 1e-10) {
  assert(Math.abs(a - b) < eps, a + ' differs from ' + b)
}
function equal(a, b) {
  return a.length === b.length && a.every((v, i) => v === b[i])
}
function run(r, monitor = false) {
  const samples = new Float32Array(frames)
  let peak = 0
  while (r.a.time < r.end) {
    advance(r, monitor ? samples : null)
    if (monitor) peak = Math.max(peak, ...samples)
    near(balance(r.a.wall), 0)
  }
  if (monitor) assert(peak > .01)
  return r.a
}
Deno.test('A stopped wall, a moved ear and an occupied port', () => {
  const a = pulse(), b = pulse({ connected: false }), c = pulse({ ears: [[.75, .4], [.34, .5]] })
  assert(a.first === 6 && a.ears[0] === 13 && a.ears[1] === 16)
  assert(c.ears[0] === 17 && c.heard !== a.heard)
  assert(!b.heard && !b.peak && !b.captured)
  assert(pulse({ full: true }).heard > a.heard && a.heard > pulse({}, true).heard)
  near(pulse({ load: 'dump' }).heard, a.heard)
  near(pulse({ load: 'open' }).captured, 0)
  for (const v of [a, b, c]) near(v.residual, 0)
})
Deno.test('A held brush changes transmission without supplying a pulse at block edges', () => {
  const a = wall(), contact = { drag: .7, drive: 0, f: shape(.38, .6) }
  transmit(a, contact)
  near(energy(a), 0)
  pluck(a, 0, 116, .56)
  const b = structuredClone(a)
  for (let i = 0; i < 30; i++) {
    transmit(a, contact)
    for (const n of [1, 3, 17, 19]) transmit(b, contact, null, n)
    assert(equal(a.ears[0].history, b.ears[0].history))
    near(energy(a), energy(b))
    near(balance(a), 0)
  }
  assert(!a.ledger.hand)
})
Deno.test('The signed junction rejects opposite phases before measuring stress', () => {
  for (const phase of [1, -1]) {
    const b = wall()
    pluck(b, 0, 110, .5)
    pluck(b, 1, 110, .5, phase)
    transmit(b)
    assert((phase === 1) === (Math.max(...b.stress) > 0))
    near(balance(b), 0)
  }
})
Deno.test('A passive store leaks, saturates and loses work on transfer', () => {
  const b = wall({ ports: [0], capacity: .004 })
  pluck(b, 0, 116, 10)
  for (let j = 0; j < 80; j++) transmit(b)
  assert(b.stores[0] > 0 && b.stores[0] <= b.capacity && !b.stores[1])
  const start = energy(b)
  const x = relocate(b, 0, 1, .002)
  near(b.stores[1], .8 * x)
  const y = withdraw(b, 1, 1)
  near(1 - y, .8 * x)
  assert(energy(b) < start)
  for (let j = 0; j < 700; j++) {
    const before = energy(b)
    transmit(b)
    assert(energy(b) <= before + 1e-12)
  }
  near(balance(b), 0)
  assert(b.ledger.leaked > 0)
})
Deno.test('Lift, restraint and the stripe left behind leave different sounds', () => {
  const b = cloth(100, 80)
  for (let x = 10; x < 90; x++) for (let y = 29; y <= 50; y++) prime(b, x, y, .68, [60, 50, 25])
  const a = wall()
  pluck(a, 0, 116, .5)
  pluck(b.wall, 0, 116, .5)
  const down = structuredClone(a), contact = { drag: .7, drive: 0, f: shape(.4, .5) }
  for (let i = 0; i < 13; i++) {
    sample(a)
    sample(b.wall)
    sample(down, contact)
    assert(!a.ears[0].level && !b.wall.ears[0].level && !down.ears[0].level)
  }
  sample(a)
  sample(b.wall)
  sample(down, contact)
  assert(a.ears[0].level !== down.ears[0].level)
  // Mass changes the rotation on the second sample after arrival.
  sample(a)
  sample(b.wall)
  sample(down, contact)
  assert(a.ears[0].level !== b.wall.ears[0].level && a.modes[0].hz > b.wall.modes[0].hz)
  near(balance(b.wall), 0)
})
function sample(w, c) {
  transmit(w, c, null, 1)
}
Deno.test('Actual work and inventory survive pickup, flow, rag, withdrawal and reloading', () => {
  const r = join(), a = r.a, bag = { ...a.purse }
  const mass = () => a.z.reduce((x, y) => x + y, 0)
  const start = mass()
  run(r)
  const acquired = bag.paint - a.purse.paint
  near(acquired, mass() - start + a.pot.mass + bag.rag - a.purse.rag, .01)
  near(bag.medium - a.purse.medium, acquired * .19, 1e-6)
  near(a.wall.weight.reduce((x, y) => x + y, 0), .7 * mass() / (a.w * a.h), 1e-7)
  near(a.wall.ledger.hand, bag.work - a.purse.work)
  near(
    a.wall.ledger.help + a.wall.ledger.hand,
    a.trace.filter((e) => e.what === 'cross').reduce((s, e) => s + e.cost, 0) +
      .00024 * a.stats.strokes + a.stats.walk * .000002 + .00027 * a.stats.wipes,
  )
  assert(a.stats.lift > 0 && a.stats.moved > 0 && a.purse.work >= 0)
})
Deno.test('Monitor is downstream. Turning the sources off removes assistance.', () => {
  const a = run(join(), true),
    b = run(join()),
    off = run(join(undefined, { voices: 0, drive: false }))
  assert(equal(a.z, b.z) && equal(plate(a), plate(b)))
  assert(JSON.stringify(a.trace) === JSON.stringify(b.trace))
  assert(a.wall.ledger.help > 0 && !off.wall.ledger.help && !equal(a.z, off.z))
  for (const e of a.trace.filter((e) => e.what === 'ear')) assert(e.through < e.t * frames)
})
Deno.test('Evidence changes one commitment, the next opportunity and a pressure decision', () => {
  const path = crossing()
  assert(path.map((v) => v.t).join() === '11,15,20,38')
  const [a, b] = path[3].values
  assert(a.due > b.due && a.pressure < b.pressure)
  const { first, left, right } = compare(join(), { listen: false })
  assert(first === 21)
  assert(left.a.trace.filter((e) => e.what === 'lift')[3].t === 104)
  assert(right.a.trace.filter((e) => e.what === 'lift')[3].t === 105)
})
Deno.test('An earlier cut honours its last pluck and wet stroke. No earlier decisions change.', () => {
  const r = join(), s = join(example.replace('stop 163', 'stop 153'))
  for (let i = 0; i < 153; i++) {
    advance(r)
    advance(s)
  }
  assert(equal(r.a.z, s.a.z) && JSON.stringify(r.a.trace) === JSON.stringify(s.a.trace))
  const result = compare(r, {}, 10)
  assert(result.first > 153 && result.right.atCut.stroke)
  assert(result.right.atCut.pending[0][0].start === 155)
  assert(result.right.a.trace.some((e) => e.what === 'attack' && e.t === 155))
  assert(
    !result.right.a.trace.some((e) =>
      e.t >= 153 && ['commit', 'dip', 'extend', 'wait'].includes(e.what)
    ),
  )
  assert(s.a.time === 153 && r.a.time === 153)
})
Deno.test('The coupled coast, single coast and static film differ on the same question', () => {
  const r = join()
  assert(compare(r, { slow: true }).diff > 0 && compare(r, { mobile: false }).diff > 0)
  assert(compare(r, {}).diff === 0)
})
Deno.test('Reject a runaway score, impossible widths and nonphysical controls', () => {
  for (
    const row of [
      'draw 2 0 0 9 9 999 butter',
      'stop 1e8',
      'strings pace 0',
      'wall capacity -1',
      'wall work 1',
      'hand work NaN',
      'hear brush',
    ]
  ) {
    let rejected = false
    try {
      join(row)
    } catch {
      rejected = true
    }
    assert(rejected, row)
  }
})
Deno.test('The dump matches the load under identical gestures. Only the hand pays again.', () => {
  const a = join(example, { work: 2, listen: false, adapt: false })
  const b = join(example, { work: 2, listen: false, adapt: false, load: 'dump' })
  const left = new Float32Array(frames), right = left.slice()
  let stereo = false
  while (a.a.time < a.end) {
    advance(a, [left, right])
    advance(b)
    stereo ||= !equal(left, right)
  }
  assert(stereo && equal(a.a.z, b.a.z))
  near(a.a.wall.ledger.heard, b.a.wall.ledger.heard)
  near(a.a.wall.ledger.help, b.a.wall.ledger.dumped)
  near(a.a.purse.work - b.a.purse.work, a.a.wall.ledger.help)
})
