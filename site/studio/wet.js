import { plate, support } from './support.js'
import { frames, limit, patch, shape, wall, withdraw } from './wall.js'
import * as coast from './vendor/motion.js'
export { plate }
export const cell = (a, x, y) =>
  Math.floor(limit(x / a.w, 0, .99999) * 12) + 12 * Math.floor(limit(y / a.h, 0, .99999) * 9)
export function cloth(w, h, opts = {}) {
  const a = support(w, h, opts)
  a.wall = wall(opts)
  a.tiles = new Uint8Array(w * h)
  a.scale = opts.scale ?? 1
  a.area = 1 / a.scale ** 2
  a.energy = Array.from({ length: 4 }, () => new Float64Array(108))
  a.queue = Array.from({ length: 17 }, () => [])
  a.stats = {
    paint: 0,
    lift: 0,
    moved: 0,
    strokes: 0,
    lifts: 0,
    skips: 0,
    wipes: 0,
    notes: 0,
    changed: 0,
    missed: 0,
    waits: 0,
    walk: 0,
    spent: 0,
    transfer: 0,
  }
  const area = w * h * a.area
  a.purse = {
    paint: opts.paint ?? area * 5,
    medium: opts.medium ?? area * 1.4,
    rag: opts.rag ?? area * 3,
    work: opts.work ?? 2,
  }
  a.pot = { mass: 0, r: 0, g: 0, b: 0 }
  for (let i = 0; i < w * h; i++) a.tiles[i] = cell(a, i % w, Math.floor(i / w))
  return a
}
export function log(a, what, values) {
  if (a.score.log) a.trace.push({ t: a.time, what, ...values })
}
function weigh(a, i, v) {
  a.wall.weight[a.tiles[i]] += v * .7 / (a.w * a.h)
}
function deposit(a, i, v, r, g, b, cover) {
  const f = 1 - Math.exp(-v * cover)
  a.r[i] += (r - a.r[i]) * f
  a.g[i] += (g - a.g[i]) * f
  a.b[i] += (b - a.b[i]) * f
  a.z[i] += v
  weigh(a, i, v)
  a.when[i] = a.time
}
export function prime(a, x, y, height, color) {
  const i = x + y * a.w
  deposit(a, i, height, ...color, 7)
}
export function distance(c, d) {
  return Math.hypot(c[0] - d[0], c[1] - d[1], c[2] - d[2])
}
export function local(a, x, y) {
  const i = Math.round(limit(x, 0, a.w - 1)) + Math.round(limit(y, 0, a.h - 1)) * a.w
  return { color: [a.r[i], a.g[i], a.b[i]], z: a.z[i], age: a.time - a.when[i], i }
}
export function spend(a, value) {
  a.purse.work -= value
  a.stats.spent += value
  a.wall.ledger.hand += value
  a.wall.ledger.heat += value
}
function storage(a, k) {
  return a.wall.load === 'store' ? a.wall.stores[k] : 0
}
// A charge is measured in area times film thickness. Pool the remaining
// tufts when the brush lifts. Neither loading nor wiping knows the endpoint.
export function dip(a, p, tool) {
  const pot = a.pot, bag = a.purse
  const width = p.width, volume = width * tool.charge
  const conflict = distance([pot.r, pot.g, pot.b], p.color)
  const wipe = pot.mass > 0 && (p.wipe ?? (conflict > tool.tolerance))
  const reach = a.lastPoint ? Math.hypot(p.x - a.lastPoint.x, p.y - a.lastPoint.y) : 0
  const fee = .00024 + reach * .000002 + (wipe ? .00027 : 0)
  if (bag.work < fee) return false
  spend(a, fee)
  a.stats.walk += reach
  if (wipe) {
    const waste = Math.min(pot.mass, bag.rag)
    pot.mass -= waste
    bag.rag -= waste
    if (waste) a.stats.wipes++
  }
  const fresh = Math.min(Math.max(0, volume - pot.mass), bag.paint, bag.medium / tool.oil)
  bag.paint -= fresh
  bag.medium -= fresh * tool.oil
  if (pot.mass + fresh < .00001) return false
  for (let j = 0; j < 3; j++) {
    const k = ['r', 'g', 'b'][j]
    pot[k] = (pot[k] * pot.mass + fresh * p.color[j]) / (pot.mass + fresh)
  }
  pot.mass += fresh
  return true
}
export function begin(a, p, tool) {
  if (!dip(a, p, tool)) return false
  const flip = Math.abs(Math.sin(p.angle)) > Math.abs(Math.cos(p.angle))
  const major = flip ? Math.sin(p.angle) : Math.cos(p.angle)
  const minor = flip ? Math.cos(p.angle) : Math.sin(p.angle)
  const n = Math.max(2, Math.round(p.width * a.scale / Math.abs(major)))
  const tufts = []
  let seed = p.seed | 0
  const rand = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296)
  let sum = 0, flex = 1, reach = 0
  for (let j = 0; j < n; j++) {
    if (j === 0 || rand() < .27) {
      flex = .6 + .68 * rand()
      reach = (rand() - .5) * .27
    }
    const d = (j + .5) / n * 2 - 1
    const factor = flex * (.7 + .54 * rand())
    sum += factor
    tufts.push({
      factor,
      reach: p.width * (reach + .22 * d * d),
      flex: flex + .12 * rand() - .42 * d ** 6,
      d,
      r: a.pot.r,
      g: a.pot.g,
      b: a.pot.b,
    })
  }
  for (const q of tufts) q.mass = q.factor * a.pot.mass / sum / a.area
  const startMass = a.pot.mass
  a.pot.mass = 0
  a.hand = {
    p,
    tool,
    flip,
    major,
    minor,
    tufts,
    startMass,
    x: p.x * a.scale,
    y: p.y * a.scale,
    travel: 0,
    age: 0,
    drag: 0,
    pressure: p.pressure,
    remaining: startMass,
    seed,
  }
  a.stats.strokes++
  log(a, 'dip', { charge: startMass, work: a.purse.work, x: p.x, y: p.y })
  return true
}
export function lift(a, why) {
  const l = a.hand
  const pot = { mass: 0, r: 0, g: 0, b: 0 }
  for (const q of l.tufts) {
    pot.mass += q.mass
    pot.r += q.r * q.mass
    pot.g += q.g * q.mass
    pot.b += q.b * q.mass
  }
  if (pot.mass) {
    pot.r /= pot.mass
    pot.g /= pot.mass
    pot.b /= pot.mass
  }
  pot.mass *= a.area
  a.pot = pot
  a.lastPoint = { x: l.x / a.scale, y: l.y / a.scale }
  a.stats.lifts++
  log(a, 'lift', { why, travel: l.travel, remaining: pot.mass })
  a.hand = null
}
export function assistance(a, x, y) {
  return storage(a, patch(x / a.w, y / a.h))
}
// The hand buys one advance at a time. Fund the hand port out of this
// same work allowance, with the remainder spent on ordinary friction.
export function stroke(a, pressure, turn = 0) {
  const l = a.hand, { p, tool, flip, tufts } = l
  const index = patch(l.x / a.w, l.y / a.h)
  const cost = tool.cost * (.45 + pressure * .55 + l.drag * .4)
  if (a.purse.work + Math.min(.012, storage(a, index)) < cost) {
    lift(a, 'spent')
    return null
  }
  let due = cost
  if (a.wall.load === 'store') due = withdraw(a.wall, index, cost)
  if (a.wall.load === 'dump') withdraw(a.wall, index, cost)
  spend(a, due)
  const count = Math.max(1, Math.round(tool.speed * a.scale * Math.abs(l.major)))
  const ds = 1 / (a.scale * Math.abs(l.major))
  const shapeHere = shape(limit(l.x / a.w), limit(l.y / a.h))
  let hits = 0, drag = 0, remaining = l.remaining
  const stride = Math.sign(l.major)
  for (let k = 0; k < count; k++) {
    const along = Math.round(flip ? l.y : l.x), centre = flip ? l.x : l.y
    const phase = (k + 1) / count
    const push = l.pressure + (pressure - l.pressure) * phase
    if (along >= 0 && along < (flip ? a.h : a.w)) {
      for (let j = 0; j < tufts.length; j++) {
        const q = tufts[j]
        const across = Math.round(centre + j + .5 - tufts.length / 2)
        if (across < 0 || across >= (flip ? a.w : a.h)) continue
        const i = flip ? across + a.w * along : along + a.w * across
        if (a.strips) a.strips.set(p.color, 3 * i)
        const h = a.z[i], tooth = a.tooth[i]
        const force = limit(push * q.flex + tooth * 3 + Math.min(.19, h * .09) - .12) *
          limit((l.travel - q.reach + .8) / Math.max(1, p.width * .18))
        if (force <= .003) continue
        const wet = Math.exp(-(a.time - a.when[i]) / (a.score.set ?? 100))
        const pickup = Math.min(h * .28, wet * force * (.05 + .075 * h))
        if (pickup > 0) {
          const f = pickup / (pickup + q.mass)
          q.r += (a.r[i] - q.r) * f
          q.g += (a.g[i] - q.g) * f
          q.b += (a.b[i] - q.b) * f
          a.z[i] -= pickup
          weigh(a, i, -pickup)
          q.mass += pickup
          a.stats.lift += pickup * a.area
        }
        const dab = Math.min(q.mass, force * tool.feed * limit(q.mass / (4 * a.scale)))
        if (dab > 0) {
          deposit(a, i, dab, q.r, q.g, q.b, tool.cover)
          q.mass -= dab
          a.stats.paint += dab * a.area
          if (a.score.mobile !== false) {
            a.queue[a.time % 17].push({ i, m: .014 * force, s: .009 * force })
          }
        }
        remaining += (pickup - dab) * a.area
        drag += force * (.19 + Math.abs(tooth) * 5 + Math.min(1, h * .29)) * (1 - .44 * wet)
        hits++
      }
    }
    const tangent = l.minor / Math.abs(l.major) + turn
    l.x += flip ? tangent : stride
    l.y += flip ? stride : tangent
    l.travel += ds
  }
  l.remaining = remaining
  drag /= Math.max(1, hits)
  const drive = limit((drag - l.drag) * .5, -1, 1) * Math.sqrt(cost / frames)
  l.age++
  l.drag = drag
  l.pressure = pressure
  log(a, 'cross', { pressure, drag, cost, due, patch: index, charge: remaining })
  return { prepaid: true, drag: Math.min(1, drag), drive, f: shapeHere }
}
// Five sweeps over 320 ms. At each later sweep use the RMS of all four
// intervening blocks. A rested slope has no stored direction.
export function flow(a) {
  const t = a.time, S = a.wall.stress
  a.energy[t % 4].set(S)
  if (a.score.mobile === false) return
  const force = a.wall.cells.map((_, i) =>
    Math.sqrt(a.energy.reduce((s, e) => s + e[i] ** 2, 0) / 4)
  )
  for (let age = 0; age <= Math.min(t, 16); age += 4) {
    const list = a.queue[(t - age) % 17]
    const dt = age ? .08 : .02
    for (const p of list) {
      const i = p.i, h = a.z[i], w = a.w
      if (h < .0001 || i < w || i >= a.z.length - w || i % w === 0 || i % w === w - 1) continue
      const stress = (age ? force : S)[a.tiles[i]]
      const extra = Math.max(0, stress - (a.score.yield ?? .016) * (1 + age * .04))
      let to = i + 1
      if (a.z[i - 1] < a.z[to]) to = i - 1
      if (a.z[i - w] < a.z[to]) to = i - w
      if (a.z[i + w] < a.z[to]) to = i + w
      const slope = h - a.z[to]
      if (slope <= 0) continue
      p.m += extra * 2
      p.s += extra * 1.38
      if (a.score.slow) p.s = coast.tilt * p.m
      const u = coast.clock(.68, dt, .17 + .18 * h)
      const c = coast.middle(coast.slow(u), coast.fast(u)),
        d = coast.crossWeight(coast.slow(u), coast.fast(u))
      const run = coast.surfaceMean(coast.slowMean(u), coast.fastMean(u), p.m, p.s)
      const m = coast.meanStep(c, d, p.m, p.s)
      p.s = coast.shearStep(c, d, p.m, p.s)
      p.m = m
      const move = Math.min(.32 * slope, run * dt * 9 * slope)
      if (move > 1e-8) {
        a.z[i] -= move
        weigh(a, i, -move)
        deposit(a, to, move, a.r[i], a.g[i], a.b[i], 3.2)
        a.stats.moved += move * a.area
      }
    }
    if (age === 16) list.length = 0
  }
}
