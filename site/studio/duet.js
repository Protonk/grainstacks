import { frames, limit, patch, pluck, relocate, shape, tone, transmit } from './wall.js'
import { assistance, begin, distance, flow, lift, local, log, spend, stroke } from './wet.js'
const parts = [[110, 147, 0, 165, 131, 110, 0, 98, 0, 131, 147], [
  196,
  220,
  165,
  0,
  196,
  0,
  247,
  220,
  0,
]]
export function players({ pace = 15, ring = 1, effort = 8, voices = 2, swap = false } = {}) {
  return parts.slice(0, voices).map((_, i) => {
    const period = pace * (i ? 1.43 : 1)
    return {
      i,
      part: parts[swap ? 1 - i : i],
      period,
      lead: i ? 8 : 5,
      n: 0,
      next: i ? 3 : 0,
      pending: [],
      effort,
      target: .0045 * ring,
      delivery: 0,
      due: 0,
      review: null,
      heard: null,
    }
  })
}
export function order(a, who, hz, work, start) {
  const p = a.players[who]
  if (!p || work <= 0 || work > p.effort || p.pending.some((n) => n.start === start)) return
  p.effort -= work
  p.pending.push({ hz, work, start })
  p.pending.sort((l, r) => l.start - r.start)
  log(a, 'commit', { who, hz, work, start })
  return true
}
function music(a, open) {
  const t = a.time
  for (const p of a.players) {
    const e = a.wall.ears[p.i]
    if (a.score.manualStrings) {
      p.tests ??= []
      if (open && t === Math.round(p.next)) {
        const hz = p.part[p.n++ % p.part.length]
        if (hz) {
          p.due++
          p.tests.push({ hz, at: t + p.lead + 6 })
        }
        p.next += p.period
      }
      if (p.tests[0]?.at === t) p.review = p.tests.shift()
    }
    if (p.review && p.review.at === t) {
      const strength = tone(e, p.review.hz)
      p.delivery += limit(1 - Math.abs(strength - p.target) / p.target)
      p.heard = strength
      log(a, 'ear', { who: p.i, strength, hz: p.review.hz, through: a.wall.clock - 1 })
      p.review = null
    }
    if (open && t === Math.round(p.next) && !a.score.manualStrings) {
      const hz = p.part[p.n++ % p.part.length]
      if (hz) {
        const adaptive = a.score.listen !== false
        const evidence = tone(e, hz)
        const correction = adaptive && p.heard !== null
          ? limit((p.target - p.heard) * 65 - evidence * 35, -.3, .42)
          : 0
        const work = limit(.48 + correction, .12, .94)
        const wait = adaptive && evidence > p.target ? 2 : 0
        log(a, 'intend', { who: p.i, hz, evidence, work, wait })
        if (order(a, p.i, hz, work, t + p.lead + wait)) {
          if (wait || correction !== 0) a.stats.changed++
        } else a.stats.missed++
        p.due++
      }
      p.next += p.period
    }
    if (p.pending[0]?.start === t) {
      const n = p.pending.shift()
      pluck(a.wall, p.i, n.hz, n.work)
      log(a, 'attack', { who: p.i, ...n })
      if (!a.score.manualStrings) p.review = { at: t + 6, hz: n.hz }
      a.stats.notes++
    }
  }
}
export const common = {
  cost: .0032,
  oil: .19,
  charge: 21,
  feed: .66,
  cover: 4,
  speed: 6,
  tolerance: 78,
  threshold: 14,
  drag: .6,
  reach: 5,
  pressure: .83,
  linger: .001,
}
export function plan(a, p, tool) {
  const here = local(a, p.x * a.scale, p.y * a.scale)
  const error = distance(here.color, p.color)
  if (!p.manual && a.score.adapt !== false && error < tool.threshold && here.z > .08) {
    a.stats.skips++
    return false
  }
  if (a.score.share && a.wall.load !== 'open') {
    const k = patch(p.x * a.scale / a.w, p.y * a.scale / a.h)
    const rich = a.wall.stores.indexOf(Math.max(...a.wall.stores))
    if (a.wall.stores[k] < tool.cost) a.stats.transfer += relocate(a.wall, rich, k, tool.cost)
  }
  const path = { ...p, pressure: p.pressure ?? tool.pressure }
  if (!begin(a, path, tool)) return false
  a.hand.error = error
  return true
}
function moveHand(a, open) {
  const l = a.hand
  if (!l) return null
  const { p, tool } = l
  const fixed = a.score.adapt === false || p.manual
  const store = assistance(a, l.x, l.y)
  const here = local(a, l.x, l.y)
  const wet = here.age < 45
  const reserve = store / tool.cost
  const tired = l.remaining < l.startMass * .095
  const satisfied = distance(here.color, p.color) < tool.threshold && here.z > .08
  const effort = l.drag > tool.drag && reserve < .45
  if (l.age && open && !fixed) {
    if (!l.waited && !tired && effort && a.purse.work > tool.cost) {
      l.waited = true
      a.stats.waits++
      spend(a, .15 * tool.cost)
      log(a, 'wait', { store })
      return { drag: Math.min(1, l.drag), drive: 0, f: shape(l.x / a.w, l.y / a.h) }
    }
    if (tired || effort || l.age >= 2 && satisfied && (!wet || tool.break)) {
      lift(a, tired ? 'exhausted' : effort ? 'ridge' : 'satisfied')
      return null
    }
    if (!wet && l.age >= p.ticks - 1 && reserve < tool.linger) {
      lift(a, 'save work')
      return null
    }
  }
  // On the closing signal the balance of the nominal path is already
  // booked. Neither side can commit another extension.
  const bonus = !fixed && open && reserve > 1 && !satisfied && l.age + 1 === p.ticks
  if (bonus && !l.extended) {
    l.extended = true
    l.p.ticks++
    log(a, 'extend', { store })
  }
  const pressure = fixed || !open
    ? p.pressure
    : limit(p.pressure * (.87 + .23 * limit(reserve) + .12 * wet - .16 * l.drag), .32, 1.2)
  const turn = (2 * (l.age + .5) / p.ticks - 1) * (p.bend ?? 0)
  const contact = stroke(a, pressure * (l.age + 1 === p.ticks ? .72 : 1), turn)
  if (a.hand && l.age >= p.ticks) lift(a, 'end')
  return contact
}
export function tick(a, cut, out) {
  const open = a.time < cut
  music(a, open)
  const contact = moveHand(a, open)
  transmit(a.wall, a.score.drive === false ? null : contact, out, frames)
  flow(a)
  a.time++
}
