import * as coast from './vendor/motion.js'
import { band, clamp, dt, observe, play, shape } from './band.js'
export function world(w, h, score = {}) {
  const a = () => new Float32Array(w * h)
  const z = a(), tooth = a(), r = a(), g = a(), b = a(), when = a()
  // Gesso over plain weave. Sets the contact threshold and actual support datum.
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = x + y * w
      const u = Math.cos(x * 1.58), v = Math.cos(y * 1.65)
      tooth[i] = .017 * (u + v + .68 * u * v)
      r[i] = 211
      g[i] = 169
      b[i] = 130
    }
  }
  when.fill(-1e5)
  return {
    w,
    h,
    z,
    r,
    g,
    b,
    tooth,
    when,
    time: 0,
    score,
    band: band(score),
    active: [],
    hand: null,
    trace: [],
    stats: { paint: 0, lift: 0, moved: 0, catches: 0, notes: 0, answers: 0, max: 0 },
    last: -99,
  }
}
function random(a) {
  a.seed = (Math.imul(1664525, a.seed) + 1013904223) >>> 0
  return a.seed / 4294967296
}
// Commit a path in support pixels. One bundle per projected pixel across the ferrule.
export function take(a, path) {
  let {
    x,
    y,
    X,
    Y,
    width,
    color,
    load = 1,
    pressure = .8,
    bend = 0,
    seed = 1,
    ticks = 10,
    wipe = true,
    until,
  } = path
  const flip = Math.abs(Y - y) > Math.abs(X - x)
  if (flip) {
    ;[x, y, X, Y] = [y, x, Y, X]
    bend = -bend
  }
  const n = Math.max(1, Math.round(Math.abs(X - x))),
    span = Math.max(2, Math.round(width * Math.hypot(1, (Y - y) / n)))
  const hand = {
    flip,
    x,
    y,
    X,
    Y,
    n,
    span,
    seed,
    bend,
    ticks,
    pressure,
    until,
    start: a.time,
    step: 0,
    tufts: [],
  }
  let tuft = 0, reach = 0
  for (let j = 0; j < span; j++) {
    if (!j || random(hand) < .22) {
      tuft = random(hand)
      reach = random(hand) - .5
    }
    let d = (j + .5) / span * 2 - 1, edge = Math.abs(d)
    let mass = load * (.5 + .82 * tuft + .25 * random(hand)) * n
    const old = !wipe && a.used?.[Math.floor(j * a.used.length / span)]
    const carry = old ? Math.min(old.mass, mass * .8) : 0
    const tint = (tuft - .5) * .09
    const mix = (i, k) => (mass * color[i] * (1 + tint) + carry * (old?.[k] || 0)) / (mass + carry)
    hand.tufts.push({
      mass: mass + carry,
      r: mix(0, 'r'),
      g: mix(1, 'g'),
      b: mix(2, 'b'),
      d,
      reach: (reach * .39 + random(hand) * .12 - .4 * d * d) * Math.min(span, n * .6),
      flex: .6 + .58 * tuft + .22 * random(hand) - .44 * edge ** 6,
    })
  }
  a.hand = hand
}
function add(a, i, h, r, g, b) {
  const f = 1 - Math.exp(-h * (a.score.cover ?? 3.2))
  a.r[i] += (r - a.r[i]) * f
  a.g[i] += (g - a.g[i]) * f
  a.b[i] += (b - a.b[i]) * f
  a.z[i] += h
  a.when[i] = a.time
}
function work(a) {
  const l = a.hand, { w, h, z, time: t } = a
  const end = Math.round(l.n * (t - l.start + 1) / l.ticks)
  let resistance = 0, hits = 0, dx = l.X - l.x, dy = l.Y - l.y
  for (; l.step < end; l.step++) {
    const f = (l.step + .5) / l.n, curve = 4 * f * (1 - f)
    const along = Math.round(l.x + Math.sign(dx) * l.step)
    if (along < 0 || along >= (l.flip ? h : w)) continue
    const centre = l.y + dy * f + l.bend * curve
    const push = l.pressure * (.5 + .66 * Math.min(1, curve * 1.8))
    for (let j = 0; j < l.span; j++) {
      const q = l.tufts[j]
      const across = Math.round(centre + q.d * l.span * .5)
      if (across < 0 || across >= (l.flip ? w : h)) continue
      const i = l.flip ? across + w * along : along + w * across
      const wet = Math.exp(-(t - a.when[i]) / (a.score.set ?? 95))
      const relief = z[i] + a.tooth[i]
      const contact = clamp(push * q.flex + Math.min(.22, relief * .1) + a.tooth[i] * 3 - .14)
      const force = contact *
        clamp((Math.min(f, 1 - f) * l.n + q.reach + 1) / Math.max(1, l.span * .14))
      if (force < .01) continue
      const pick = Math.min(z[i] * .32, wet * force * (.065 + relief * .095))
      if (pick > 0) {
        const c = pick / (q.mass + pick)
        q.r += (a.r[i] - q.r) * c
        q.g += (a.g[i] - q.g) * c
        q.b += (a.b[i] - q.b) * c
        q.mass += pick
        z[i] -= pick
        a.stats.lift += pick
      }
      const deposit = Math.min(
        q.mass,
        force * (a.score.feed ?? .68) * Math.min(1, q.mass / (l.n * .22 + .2)),
      )
      if (deposit > .0001) {
        q.mass -= deposit
        add(a, i, deposit, q.r, q.g, q.b)
        a.stats.paint += deposit
        if (a.score.mobile !== false) {
          a.active.push({ i, m: force * .015, s: force * .01, made: t })
        }
      }
      resistance += force * (.16 + Math.abs(a.tooth[i]) * 6 + Math.min(1, relief * .31))
      hits++
    }
  }
  const drag = resistance / Math.max(1, hits)
  if (drag > .13 && drag > (l.drag ?? 0) * 1.055 && t - a.last > 5) {
    a.last = t
    a.stats.catches++
    observe(a.band, 'brush', t)
    record(a, 'catch', 'brush', { drag })
  }
  l.drag = drag
  if (
    l.step >= l.n ||
    (l.until === 'skip' && l.step > l.n * .12 &&
      l.tufts.filter((q) => q.mass < .05 * l.n).length > l.span * .48)
  ) {
    a.used = l.tufts
    a.hand = null
    record(a, 'lift', 'brush', { fraction: l.step / l.n })
  }
  return drag
}
function move(a) {
  const { active, z, w, h, band: b } = a
  let n = 0
  for (const p of active) {
    const i = p.i, x = i % w, y = (i - x) / w
    if (x < 1 || x >= w - 1 || y < 1 || y >= h - 1 || z[i] < .001) continue
    const age = a.time - p.made
    if (age >= (a.score.skin ?? 5)) continue
    active[n++] = p
    const sx = Math.sin(Math.PI * x / w), sy = Math.sin(Math.PI * y / h)
    const stress = b.modes[0].peak * sx * sy +
      b.modes[1].peak * Math.abs(Math.sin(Math.PI * 2 * x / w)) * sy +
      b.modes[2].peak * sx * Math.abs(Math.sin(Math.PI * 2 * y / h))
    const excess = Math.max(0, stress - (a.score.yield ?? .26) * (1 + age * .06))
    // Yield unlocks downslope motion. The two fitted horizontal layer readings
    // coast independently between pushes. Integrate travel BEFORE replacing them.
    let to = i + 1
    if (z[i - 1] < z[to]) to = i - 1
    if (z[i - w] < z[to]) to = i - w
    if (z[i + w] < z[to]) to = i + w
    const slope = z[i] - z[to]
    if (slope <= 0) continue
    if (excess > 0) {
      p.m += excess * .42
      p.s += excess * .29
    }
    if (p.m < .00001) continue
    const u = coast.clock(.85, dt, .16 + .13 * z[i])
    const slow = coast.slow(u),
      fast = coast.fast(u),
      c = coast.middle(slow, fast),
      d = coast.crossWeight(slow, fast)
    const run = coast.surfaceMean(coast.slowMean(u), coast.fastMean(u), p.m, p.s)
    const m = coast.meanStep(c, d, p.m, p.s)
    p.s = coast.shearStep(c, d, p.m, p.s)
    p.m = m
    const amount = Math.min(.32 * slope, run * dt * 7 * slope)
    z[i] -= amount
    add(a, to, amount, a.r[i], a.g[i], a.b[i])
    a.stats.moved += amount
  }
  active.length = n
}
function record(a, what, who, data) {
  if (what === 'sound') a.stats.notes++
  if (what === 'hear' && data.who === 'brush') a.stats.answers++
  if (a.score.log) a.trace.push({ t: a.time, what, by: who, ...data })
}
export function tick(a, cut = Infinity, out = null) {
  const open = a.time < cut
  let drag = 0
  if (a.hand) {
    const l = a.hand, f = l.step / l.n, u = l.x + (l.X - l.x) * f, v = l.y + (l.Y - l.y) * f
    const x = (l.flip ? v : u) / a.w, y = (l.flip ? u : v) / a.h
    const prior = a.stats.paint - a.stats.lift
    drag = work(a)
    const dm = (a.stats.paint - a.stats.lift - prior) / (a.w * a.h)
    a.band.modes.forEach((m, i) => {
      m.shape = shape(i, x, y)
      m.mass = Math.max(0, m.mass + dm * m.shape * m.shape * .65)
    })
  }
  play(a.band, a.time, open, drag, out, (...args) => record(a, ...args))
  move(a)
  a.stats.max = Math.max(a.stats.max, ...a.band.modes.map((m) => m.peak))
  a.time++
}
export function plate(a, white = false) {
  const rgb = new Uint8ClampedArray(a.w * a.h * 3)
  const h = (i) => a.z[i] + a.tooth[i]
  for (let i = 0; i < a.z.length; i++) {
    const x = i % a.w, y = (i - x) / a.w
    let u = x && x < a.w - 1 ? h(i + 1) - h(i - 1) : 0,
      v = y && y < a.h - 1 ? h(i + a.w) - h(i - a.w) : 0
    const strength = white ? 1.35 : .43
    u *= strength
    v *= strength
    const shade = (.56 * u + .4 * v + .68) / Math.sqrt(1 + u * u + v * v) - .68
    for (let k = 0; k < 3; k++) {
      rgb[3 * i + k] = white ? 201 + shade * 177 : [a.r, a.g, a.b][k][i] + shade * 77
    }
  }
  return rgb
}
