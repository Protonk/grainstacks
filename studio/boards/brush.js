import { feel, sink, stores } from './membrane.js'

// Distances in drawing units. Volume in height × square drawing units.
// RGB describes the exposed surface, not buried layers of pigment.
const unit = (x) => Math.max(0, Math.min(1, x))
const swatch = (h) => [16, 8, 0].map((k) => (parseInt(h, 16) >> k) & 255)
export function cloth(width, height, scale = 1, ground = 'd9ae78') {
  const w = Math.round(width * scale), h = Math.round(height * scale)
  if (
    !(w > 0 && h > 0 && [width, height, scale].every((v) => Number.isFinite(v) && v > 0) &&
      /^[0-9a-f]{6}$/i.test(ground))
  ) throw Error('Invalid support')
  const n = w * h,
    z = new Float32Array(n),
    tooth = new Float32Array(n),
    rgb = new Float32Array(n * 3),
    when = new Float32Array(n)
  const owner = new Uint32Array(n), colour = swatch(ground)
  const warp = Float32Array.from({ length: w }, (_, x) => Math.cos((x + .5) * 3.9 / scale))
  for (let y = 0; y < h; y++) {
    const v = Math.cos((y + .5) * 3.5 / scale)
    for (let x = 0; x < w; x++) {
      const i = x + w * y, u = warp[x]
      tooth[i] = .019 * (u + v + .6 * u * v)
      rgb[3 * i] = colour[0]
      rgb[3 * i + 1] = colour[1]
      rgb[3 * i + 2] = colour[2]
    }
  }
  return {
    w,
    h,
    scale,
    z,
    tooth,
    rgb,
    when,
    owner,
    colours: [colour],
    time: 0,
    brush: null,
    account: { loaded: 0, deposited: 0, picked: 0, wasted: 0, dips: 0, wipes: 0, passes: 0 },
  }
}
export function balance(a) {
  const { loaded, deposited, picked, wasted } = a.account
  const held = a.brush?.tufts.reduce((s, q) => s + q.m, 0) ?? 0
  const surface = a.z.reduce((s, v) => s + v, 0) / (a.scale ** 2)
  const pores = a.pores && stores(a)
  const onCloth = surface + (pores?.inside ?? 0)
  return {
    ...a.account,
    ...(pores ? { surface, pores } : {}),
    held,
    onCloth,
    transferError: deposited - picked - onCloth,
    error: loaded - wasted - held - onCloth,
  }
}
export function wipe(a) {
  if (!a.brush) return
  for (const q of a.brush.tufts) a.account.wasted += q.m
  a.account.wipes++
  a.brush = null
  a.time += 2
}
// Cross section, left to right. Reach, compliance and share of the dip.
// No intended movement is visible here.
const cut = [
  [-.085, .47, .53],
  [.04, .96, .86],
  [0, .82, .9],
  [.083, 1.12, 1.1],
  [.028, .93, 1],
  [.009, 1.1, 1.08],
  [.054, .82, .9],
  [.1, 1.03, 1.1],
  [.083, 1.1, 1],
  [.025, .92, 1.05],
  [.063, 1.05, .94],
  [-.015, .74, .72],
  [-.12, .4, .5],
]
export function dip(a, hex, width, load = 220) {
  if (
    !(Number.isFinite(width) && width > 0 && Number.isFinite(load) && load > 0 &&
      /^[0-9a-f]{6}$/i.test(hex))
  ) throw Error('Check dip, width and colour')
  if (a.brush && width !== a.brush.width) throw Error('Wipe before changing brushes')
  const colour = swatch(hex), n = Math.max(1, Math.ceil(width * a.scale * .6)), tufts = []
  for (let j = 0; j < n; j++) {
    const u = (j + .5) / n * (cut.length - 1), k = Math.floor(u), t = u - k
    const [reach, flex, fraction] = cut[k].map((p, i) => p + (cut[k + 1][i] - p) * t)
    const old = a.brush?.tufts[j]
    const fresh = load * width * fraction / n, m = fresh + (old?.m ?? 0)
    // Pairs and triples of hairs bound together part slightly at the tip.
    const strand = [1, .93, .70, 1, 1.08, .99, .88, 1.03, 1.01, .82, .63, 1.02][j % 12]
    const tint = 1 + .13 * (flex * strand - .91)
    const [r, g, b] = colour.map((v, i) =>
      (fresh * v * tint + (old ? old.m * [old.r, old.g, old.b][i] : 0)) / m
    )
    tufts.push({ m, r, g, b, flex: flex * strand, reach: reach + (strand - 1) * .12 })
    a.account.loaded += fresh
  }
  a.account.dips++
  a.brush = { tufts, colour, width }
  a.time += 2
}

export function wait(a, ticks) {
  if (!Number.isSafeInteger(ticks) || ticks < 0) throw Error('Invalid rest')
  a.time += ticks
}

function touch(a, q, i, push, body) {
  const { z, tooth, rgb, when, account, scale } = a
  const s2 = scale * scale, old = z[i], relief = old + tooth[i]
  const force = unit(push * q.flex + Math.min(.16, old * .075) + tooth[i] * 2.4 - .08)
  if (force <= 0) return 0
  const contact = a.pores && feel(a, q, i, old, force)
  const damp = contact?.damp ?? 0
  const resistance = (1 - .1 * damp) * force *
    (.14 + Math.abs(tooth[i]) * 1.45 + 1.45 * old / (3 + old))
  const pick = old > 0
    ? Math.min(.24 * old, Math.exp((when[i] - a.time) / 85) * force * (.045 + .074 * relief))
    : 0
  const k = 3 * i
  if (pick > 0) {
    q.m += pick / s2
    const f = pick / (s2 * q.m)
    q.r += (rgb[k] - q.r) * f
    q.g += (rgb[k + 1] - q.g) * f
    q.b += (rgb[k + 2] - q.b) * f
    account.picked += pick / s2
  }
  // Flux falls with charge per unit tuft width. No target length in the valve.
  const line = q.m * a.brush.tufts.length / a.brush.width
  const give = Math.min(q.m * s2, force * body * .73 * Math.min(1, line / 9))
  const left = contact ? sink(a, q, contact, give) : give
  if (give > 0) {
    const f = 1 - Math.exp(-3.45 * left)
    rgb[k] += (q.r - rgb[k]) * f
    rgb[k + 1] += (q.g - rgb[k + 1]) * f
    rgb[k + 2] += (q.b - rgb[k + 2]) * f
    q.m -= give / s2
    account.deposited += give / s2
    when[i] = a.time
  }
  z[i] = old - pick + left
  return resistance
}

// Only the first encounter with a pixel during one pass counts. Lift to retrace.
function sweep(a, h, x, y, width, dx, dy) {
  const { w, h: height, brush, owner } = a
  const { tufts } = brush
  const count = Math.ceil(width * 1.8)
  for (let j = 0; j < count; j++) {
    const d = (j + .5) / count
    const q = tufts[Math.floor(d * tufts.length)]
    const across = (d - .5) * width, along = q.reach * width
    const ix = Math.floor(x - dy * across + dx * along),
      iy = Math.floor(y + dx * across + dy * along)
    if (ix < 0 || iy < 0 || ix >= w || iy >= height) continue
    const i = ix + w * iy
    if (owner[i] === h.id) continue
    owner[i] = h.id
    const resistance = touch(a, q, i, h.pressure, h.body)
    h.swept++
    if (resistance === 0) continue
    h.drag += resistance
    h.count++
  }
}

export function follow(a, points, options = {}) {
  const { body = 1, pressure = 1, rise = Infinity, step = 4, trace = false } = options
  if (
    !a.brush || points.length < 2 ||
    !points.every((p) =>
      (p.length === 2 || p.length === 3) && p.every(Number.isFinite) && (p[2] ?? 1) >= 0
    ) ||
    ![step, body, pressure].every((v) => Number.isFinite(v) && v > 0) || !(rise > 0)
  ) throw Error('Check brush and movement')
  const { brush, scale, account } = a
  const h = { id: ++account.passes, body, pressure, count: 0, swept: 0, drag: 0 }
  a.colours.push(brush.colour)
  const start = a.time, log = [], span = brush.width * scale
  let distance = 0, prevX, prevY, previous, stopped = false
  let mark = account.deposited, lifted = account.picked
  function read(x, y) {
    const drag = h.count ? h.drag / h.count : null
    const change = previous != null && drag != null ? drag - previous : null
    if (trace) {
      log.push({
        tick: a.time,
        x,
        y,
        travel: distance,
        swept: h.swept,
        contact: h.count,
        drag,
        change,
        deposit: account.deposited - mark,
        pickup: account.picked - lifted,
      })
    }
    previous = drag
    h.drag = h.count = h.swept = 0
    mark = account.deposited
    lifted = account.picked
    a.time++
    // A sealed control may borrow the other brush’s lift at this reading.
    if (options.liftAt !== undefined) return distance >= options.liftAt
    return change !== null && change >= rise
  }
  let next = step
  outer: for (let p = 1; p < points.length; p++) {
    const [x, y, f = 1] = points[p - 1], [X, Y, F = 1] = points[p]
    const length = Math.hypot(X - x, Y - y)
    if (!length) continue
    const dx = (X - x) / length, dy = (Y - y) / length
    // Pivot the hairs at each corner before advancing.
    if (prevX !== undefined) {
      const angle = Math.atan2(prevX * dy - prevY * dx, prevX * dx + prevY * dy)
      const n = Math.ceil(Math.abs(angle) * span * f)
      const from = Math.atan2(prevY, prevX)
      for (let k = 1; k <= n; k++) {
        const u = from + angle * k / n
        sweep(a, h, x * scale, y * scale, span * f, Math.cos(u), Math.sin(u))
      }
    }
    prevX = dx
    prevY = dy
    const delta = .60 / (scale + Math.abs(F - f) * span * .55 / length)
    const origin = distance
    let t = 0
    while (t < length) {
      const end = Math.min(length, next - origin, t + delta)
      const mid = (end + t) * .5
      sweep(
        a,
        h,
        (x + mid * dx) * scale,
        (y + mid * dy) * scale,
        span * (f + (F - f) * mid / length),
        dx,
        dy,
      )
      t = end
      distance = origin + t
      if (distance >= next - 1e-9) {
        const stop = read(x + dx * t, y + dy * t)
        next += step
        if (stop && (length - t > 1e-9 || p < points.length - 1)) {
          stopped = true
          break outer
        }
      }
    }
  }
  if (distance > next - step + 1e-9) read(...points.at(-1))
  a.time++ // up
  return { id: h.id, start, end: a.time, distance, reason: stopped ? 'resistance' : 'end', log }
}

export function stroke(a, points, hex, width, opts = {}) {
  if (!opts.carry) wipe(a)
  dip(a, hex, width, opts.load)
  return follow(a, points, opts)
}

// These readings have no route back to the brush.
export function print(a, kind = 'oil') {
  const { w, h, rgb, z, tooth, scale } = a
  if (kind === 'colour') return new Uint8ClampedArray(rgb)
  if (!['oil', 'cast', 'strips'].includes(kind)) throw Error('Unknown print')
  const out = new Uint8ClampedArray(w * h * 3)
  const height = (i) => z[i] + tooth[i]
  const white = kind === 'cast', gain = scale * (white ? .62 : .30)
  for (let i = 0; i < w * h; i++) {
    if (kind === 'strips') {
      out.set(a.colours[a.owner[i]], 3 * i)
      continue
    }
    const x = i % w
    const u = x && x < w - 1 ? (height(i + 1) - height(i - 1)) * gain : 0
    const v = i >= w && i < w * (h - 1) ? (height(i + w) - height(i - w)) * gain : 0
    const light = (.52 * u + .48 * v + .68) / Math.sqrt(1 + u * u + v * v) - .68
    for (let j = 3 * i; j < 3 * i + 3; j++) out[j] = white ? 202 + light * 159 : rgb[j] + light * 68
  }
  return out
}
