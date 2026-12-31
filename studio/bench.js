import { band, observe, play } from '../site/studio/band.js'
import { advance, compare, join } from '../site/studio/join.js'
import { balance, energy, pluck, shape, transmit, wall } from '../site/studio/wall.js'

export function pulse(options = {}, hold = false) {
  const b = wall(options)
  if (options.full) b.stores.fill(b.capacity)
  const start = energy(b)
  pluck(b, 0, 110, .48)
  let peak = 0, first = null
  const ears = b.ears.map(() => null)
  const contact = hold ? { drag: 1, drive: 0, f: shape(.4, .55) } : null
  for (let sample = 0; sample < 800; sample++) {
    transmit(b, contact, null, 1)
    const motion = Math.abs(b.modes[0].v)
    if (first === null && motion > 0) first = sample
    for (const [i, e] of b.ears.entries()) if (e.level && ears[i] === null) ears[i] = sample
    peak = Math.max(peak, motion)
  }
  return { first, peak, ears, ...b.ledger, remaining: energy(b), residual: balance(b) + start }
}

// Only change what the first musician could hear. Make a parallel
// sounding of the same ground with a stationary restraint and substitute
// its last 80 ms during the first review and the following decision.
// No motion, work or mass crosses from the auxiliary bench.
export function crossing() {
  const natural = join(), substitute = structuredClone(natural)
  const held = structuredClone(natural.a.wall)
  const results = []
  const pair = [natural, substitute]
  for (let t = 0; t < 50; t++) {
    if (t < 16) {
      if (t === 5) pluck(held, 0, 110, .48)
      if (t === 11) pluck(held, 1, 196, .48)
      if (t === 11 || t === 15) substitute.a.wall.ears[0].history.set(held.ears[0].history)
      transmit(held, t >= 5 ? { drag: 1, drive: 0, f: shape(.4, .55) } : null)
    }
    for (const r of pair) advance(r)
    if (t === 11 || t === 15) substitute.a.wall.ears[0].history.set(natural.a.wall.ears[0].history)
    for (const event of ['ear', 'commit', 'attack', 'cross']) {
      const values = pair.map((r) =>
        r.a.trace.find((v) => v.t === t && v.what === event && (!v.who))
      )
      if (!values[0] || results.some((r) => r.event === event)) continue
      const key = event === 'ear' ? 'strength' : event === 'cross' ? 'pressure' : 'work'
      if (values[0][key] !== values[1][key]) results.push({ t, event, values })
    }
  }
  return results
}
export function trial(options = {}) {
  const r = join(undefined, options)
  while (r.a.time < r.end) advance(r)
  return {
    ...r.atCut,
    lifts: r.a.trace.filter((e) => e.what === 'lift').map((e) => e.t),
    hanging: balance(r.a.wall),
  }
}
export function experiments() {
  const controls = {
    both: {},
    fixedStore: { adapt: false, listen: false, work: 2 },
    fixedDump: { adapt: false, listen: false, work: 2, load: 'dump' },
    hand: { voices: 0 },
    strings: { painter: false },
    fixed: { listen: false, adapt: false },
    listening: { adapt: false },
    looking: { listen: false },
    swap: { swap: true },
    dump: { load: 'dump' },
    open: { load: 'open' },
    slow: { slow: true },
  }
  const comparisons = {}
  for (
    const [name, opts, ticks] of [['fixedAttacks', { listen: false }, 0], ['early', {}, 10], [
      'slow',
      { slow: true },
      0,
    ]]
  ) {
    const { first, at, diff, right } = compare(join(), opts, ticks)
    comparisons[name] = { first, at, diff, cut: right.atCut }
  }
  return {
    messenger: [messenger(true), messenger(false)],
    pulse: {
      bare: pulse(),
      disconnected: pulse({ connected: false }),
      moved: pulse({ ears: [[.75, .4], [.34, .5]] }),
      full: pulse({ full: true }),
      open: pulse({ load: 'open' }),
      restrained: pulse({}, true),
    },
    crossing: crossing(),
    join: Object.fromEntries(Object.entries(controls).map(([k, v]) => [k, trial(v)])),
    comparisons,
  }
}
if (import.meta.main) console.log(JSON.stringify(experiments(), null, 2))

// Run the original clocks twice as guest decision makers. Only these
// clocks may see the ground-truth drag events through the old messenger.
function messenger(listen) {
  const r = join(undefined, { manualStrings: true }), b = band({ ...r.a.score, listen })
  let last = -99, prior = 0, reports = 0, arrivals = 0
  for (const p of b.people) {
    p.part = r.a.players[b.people.indexOf(p)].part
  }
  while (r.a.time < r.end) {
    const t = r.a.time
    play(b, t, t < r.cut, 0, null, (what, who, data) => {
      if (what === 'commit') r.keys.push({ t, i: +(who === 'gut'), hz: data.hz, work: .48 })
      if (what === 'hear' && data.who === 'brush') arrivals++
    })
    advance(r)
    const drag = r.a.trace.find((e) => e.t === t && e.what === 'cross')?.drag ?? 0
    if (drag > .13 && drag > prior * 1.055 && t - last > 5) {
      last = t
      reports++
      observe(b, 'brush', t)
    }
    prior = drag
  }
  return {
    reports,
    arrivals,
    orders: r.keys,
    lifts: r.a.trace.filter((e) => e.what === 'lift').map((e) => e.t),
  }
}
