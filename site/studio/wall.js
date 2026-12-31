// Normal coordinates. Squared amplitudes are work in bench units.
// Each port mixes two incoming amplitudes by an orthogonal rotation.
export const rate = 2000, frames = 40
const pi = Math.PI, sq = (x) => x * x
export const limit = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))
export const patch = (x, y) => +(x >= .5) + 2 * (y >= .5)
export function shape(x, y) {
  const f = Math.sin(pi * x) * Math.sin(pi * y)
  return [f, 2 * f * Math.cos(pi * x), 2 * f * Math.cos(pi * y)]
}
function oscillator(hz) {
  return { hz, q: 0, v: 0, s: Math.sin(2 * pi * hz / rate), c: Math.cos(2 * pi * hz / rate) }
}
function tune(o, hz) {
  o.hz = hz
  o.s = Math.sin(2 * pi * hz / rate)
  o.c = Math.cos(2 * pi * hz / rate)
}
function line(delay) {
  return { a: new Float64Array(delay), i: 0 }
}
// A room with one reflected path. Energy leaves through the other port.
function pass(l, v, r) {
  const u = l.a[l.i], c = Math.sqrt(1 - r * r)
  l.a[l.i] = c * v + r * u
  l.i = (l.i + 1) % l.a.length
  // Direct and reflected arrivals share a separate delay for flight.
  return c * u - r * v
}
function flight(l, v) {
  const u = l.a[l.i]
  l.a[l.i] = v
  l.i = (l.i + 1) % l.a.length
  return u
}
export function wall(
  {
    tuning = 116,
    load = 'store',
    capacity = .12,
    connected = true,
    ears = [[.34, .43], [.71, .58]],
    leak = .001,
    ports = [0, 1, 2, 3],
  } = {},
) {
  const cells = Array.from(
    { length: 108 },
    (_, i) => shape((i % 12 + .5) / 12, (Math.floor(i / 12) + .5) / 9),
  )
  return {
    tuning,
    load,
    connected,
    capacity,
    leak,
    ports,
    cells,
    weight: new Float64Array(108),
    stores: [0, 0, 0, 0],
    source: [oscillator(110), oscillator(165)],
    modes: [1, 1.43, 1.92].map((r) => ({ ...oscillator(tuning * r), ratio: r })),
    back: line(17),
    gap: line(6),
    ears: ears.map(([x, y]) => ({
      f: shape(x, y),
      path: line(4 + Math.round(9 * x)),
      room: line(23 + Math.round(y * 11)),
      history: new Float64Array(160),
      at: 0,
      level: 0,
    })),
    clock: 0,
    ledger: { plucks: 0, hand: 0, heat: 0, heard: 0, captured: 0, dumped: 0, help: 0, leaked: 0 },
    stress: new Float64Array(108),
  }
}
export function energy(b) {
  let stored = b.stores.reduce((a, v) => a + v, 0)
  for (const o of [...b.source, ...b.modes]) stored += sq(o.q) + sq(o.v)
  for (const l of [b.back, b.gap, ...b.ears.flatMap((e) => [e.path, e.room])]) {
    for (const x of l.a) {
      stored += x * x
    }
  }
  return stored
}
export function balance(b) {
  const l = b.ledger
  return l.plucks + l.hand - l.heat - l.heard - energy(b)
}
export function pluck(b, i, hz, work, sign = 1) {
  const p = b.source[i]
  b.ledger.heat += sq(p.q) + sq(p.v)
  b.ledger.plucks += work
  tune(p, hz)
  p.q = 0
  p.v = Math.sign(sign) * Math.sqrt(work)
}
export function withdraw(b, index, cost) {
  const use = Math.min(cost, b.stores[index], .012)
  b.stores[index] -= use
  if (b.load === 'dump') b.ledger.dumped += use
  else b.ledger.help += use
  b.ledger.heat += use
  return cost - use
}
export function relocate(b, from, to, amount) {
  if (from === to) return 0
  const value = Math.min(b.stores[from], amount, (b.capacity - b.stores[to]) / .8)
  b.stores[from] -= value
  b.stores[to] += .8 * value
  b.ledger.heat += .2 * value
  return value
}
function rotate(o) {
  const v = o.v * o.c - o.q * o.s
  o.q = o.q * o.c + o.v * o.s
  o.v = v
}
function project(m, f) {
  return m[0].v * f[0] + m[1].v * f[1] + m[2].v * f[2]
}
function damp(m, f, loss) {
  const norm = sq(f[0]) + sq(f[1]) + sq(f[2])
  if (!norm) return 0
  const v = project(m, f), d = v * loss / norm
  m[0].v -= f[0] * d
  m[1].v -= f[1] * d
  m[2].v -= f[2] * d
  return v * d * (2 - loss)
}
const pickups = [shape(.25, .25), shape(.75, .25), shape(.25, .75), shape(.75, .75)]
// Positive damping extracts signed wave amplitudes through the painted face.
function radiate(m, e) {
  const v = project(m, e.f), n = e.f[0] ** 2 + e.f[1] ** 2 + e.f[2] ** 2
  if (!n) return 0
  const d = v * .002
  m[0].v -= d * e.f[0]
  m[1].v -= d * e.f[1]
  m[2].v -= d * e.f[2]
  return v * Math.sqrt(.004 - .000004 * n)
}
export function transmit(b, contact = null, out = null, count = frames) {
  const m = b.modes, L = b.ledger, F = contact?.f
  const a = b.source[0], c = b.source[1]
  for (let k = 0; k < 3; k++) {
    let mass = 0
    for (let j = 0; j < 108; j++) mass += b.weight[j] * sq(b.cells[j][k])
    const o = m[k]
    // Local loading affects both inertia and restoring tension.
    tune(o, b.tuning * o.ratio * Math.sqrt((1 + .09 * mass) / (1 + mass)))
    o.loss = Math.exp(-(4 + 6 * mass) / rate)
  }
  let xx = 0, yy = 0, zz = 0, xy = 0, xz = 0, yz = 0
  for (let j = 0; j < count; j++) {
    rotate(a)
    rotate(c)
    // Two string outlets meet at a matched junction.
    const s = (a.v + c.v) * .06, d = (a.v - c.v) * .06
    a.v *= Math.sqrt(1 - .0072)
    c.v *= Math.sqrt(1 - .0072)
    L.heat += d * d
    let rear = flight(b.gap, pass(b.back, s, .28))
    for (let k = 0; k < 3; k++) {
      const o = m[k]
      rotate(o)
      L.heat += sq(o.v) * (1 - sq(o.loss))
      o.v *= o.loss
      if (b.connected) {
        const u = [.115, .084, -.069][k], c = Math.sqrt(1 - u * u), v = o.v
        o.v = c * v + u * rear
        rear = c * rear - u * v
      }
    }
    L.heat += rear * rear
    if (F) {
      // The incoming hand wave is paid for in full. Static contact only damps.
      let hand = contact.drive || 0
      if (contact.prepaid) L.heat -= hand * hand
      else L.hand += hand * hand
      for (let k = 0; k < 3; k++) {
        const u = .13 * F[k] * contact.drag, c = Math.sqrt(1 - u * u), v = m[k].v
        m[k].v = c * v + u * hand
        hand = c * hand - u * v
      }
      L.heat += hand * hand
    }
    for (let k = 0; k < 4; k++) {
      const leak = b.stores[k] * b.leak / frames
      b.stores[k] -= leak
      L.heat += leak
      L.leaked += leak
      if (b.load === 'open' || !b.ports.includes(k)) continue
      const loss = .0025 * (1 - b.stores[k] / b.capacity)
      const work = damp(m, pickups[k], loss)
      const deposit = Math.min(.8 * work, b.capacity - b.stores[k])
      b.stores[k] += deposit
      L.captured += deposit
      L.heat += work - deposit
    }
    const x = m[0].v, y = m[1].v, z = m[2].v
    xx += x * x
    yy += y * y
    zz += z * z
    xy += x * y
    xz += x * z
    yz += y * z
    for (let k = 0; k < b.ears.length; k++) {
      const e = b.ears[k], v = flight(e.path, pass(e.room, radiate(m, e), .36))
      L.heard += v * v
      e.level = v
      e.history[e.at] = v
      e.at = (e.at + 1) % e.history.length
      if (out) {
        const channel = Array.isArray(out) ? out[k] : k === 0 ? out : null
        if (channel) channel[j] = Math.tanh(34 * v)
      }
    }
    b.clock++
  }
  // Signed interference precedes RMS reduction at each material cell.
  for (let k = 0; k < 108; k++) {
    const f = b.cells[k], x = f[0], y = f[1], z = f[2]
    b.stress[k] = Math.sqrt(
      Math.max(
        0,
        (x * x * xx + y * y * yy + z * z * zz + 2 * (x * y * xy + x * z * xz + y * z * yz)) / count,
      ),
    )
  }
}
export function tone(ear, hz) {
  let x = 0, y = 0
  const w = 2 * pi * hz / rate, s = Math.sin(w), c = Math.cos(w)
  for (let j = 0; j < ear.history.length; j++) {
    const v = ear.history[(ear.at + j) % ear.history.length]
    const h = x * c - y * s + v
    y = x * s + y * c
    x = h
  }
  return Math.hypot(x, y) * 2 / ear.history.length
}
