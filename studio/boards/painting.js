// The drawing proposes a route and a dip. The support can turn the hand.
// The long runs crossing the drawing take their colours from the paint.
import { balance, cloth, print, stroke } from './brush.js'
import { inside, stretch } from './membrane.js'
import { current } from './current.js'
import { runs } from './runs.js'
import { mix } from './drawing.js'
import { digest, write } from './save.js'
import { png, reduce } from './print.js'
import { createHash } from 'node:crypto'

const { hypot, atan2, sin, cos, min, max, floor } = Math
const axis = (angle) => atan2(sin(2 * angle), cos(2 * angle)) / 2
const hash = (a) => digest(new Uint8Array(a.buffer, a.byteOffset, a.byteLength))
const byte = (n) => min(255, max(0, Math.round(n)))
const hex = (c) => c.map((n) => byte(n).toString(16).padStart(2, '0')).join('')

export function across(points, width, fabric, freedom) {
  const [x, y] = points[Math.floor(points.length / 2)]
  const [x0, y0] = points[0], [x1, y1] = points.at(-1)
  const span = hypot(x1 - x0, y1 - y0)
  // A long edge or a wiry line gives less easily than a dab.
  const give = freedom * min(1, 5 * width / (span || 1)) / (1 + (span / 89) ** 3)
  if (!give || !span) return points
  const cx = points.length === 2 ? (x0 + x1) / 2 : x, cy = points.length === 2 ? (y0 + y1) / 2 : y
  const { angle, strength } = fabric.bearing(cx, cy, width)
  const turn = axis(angle - atan2(y1 - y0, x1 - x0)) * min(1, give * strength)
  if (!turn) return points
  const u = cos(turn), v = sin(turn)
  return points.map((
    [px, py, ...w],
  ) => [cx + (px - cx) * u - (py - cy) * v, cy + (px - cx) * v + (py - cy) * u, ...w])
}

function at(a, x, y) {
  const index = 3 *
    (min(a.w - 1, max(0, floor(x * a.scale))) + a.w * min(a.h - 1, max(0, floor(y * a.scale))))
  return [a.rgb[index], a.rgb[index + 1], a.rgb[index + 2]]
}

// A colour change can check a movement. Keep some opportunities to cross an edge.
function answer(a, pass, hand, put) {
  const { points, width, weight, voice } = pass
  const mid = points[Math.floor(points.length / 2)]
  const c = at(a, ...mid), l = at(a, ...points[0]), r = at(a, ...points.at(-1))
  const jump = max(
    ...c.map((channel, i) => max(Math.abs(l[i] - channel), Math.abs(r[i] - channel))),
  )
  const shorten = min(.8, max(0, (jump - 23) / 119)) * hand.resist
  const path = shorten
    ? points.map(([x, y, w]) => [x + (mid[0] - x) * shorten, y + (mid[1] - y) * shorten, w])
    : points
  const base = hex(c.map((v, i) => v + (l[i] + r[i] - 2 * v) * hand.blend / 2))
  const [colour, amount] = hand.dishes[voice % hand.dishes.length]
  const paint = mix(base, colour, amount * weight * (hand.tint ?? 1))
  // Lay down a wider, darker stroke to divide two neighbouring patches.
  const span = width * (1 - .58 * shorten)
  if (hand.seam && weight > .32) {
    put(path, mix(base, hand.seam[0], hand.seam[1]), span + hand.seam[2], {
      group: hand.name,
      body: hand.body * .8,
      pressure: .88,
      load: hand.load,
    })
  }
  put(path, paint, span, {
    group: hand.name,
    body: hand.body * (.43 + .57 * weight) * (1 - .91 * shorten),
    load: hand.load,
    pressure: hand.pressure ?? .9,
    rise: hand.rise,
  }, { proposed: points, tips: [l, c, r], jump, shorten, base })
  return shorten
}

export function paint(
  study,
  draw,
  scale = 1,
  { move = [0, 0], mixDip, compare = false, observe } = {},
) {
  const { size: [w, h], ground, relief, turn, layers } = study
  const a = cloth(w, h, scale, ground), fabric = current(w, h, ...move)
  if (study.linen) stretch(a, study.linen)
  const source = createHash('sha256'), routes = createHash('sha256')
  const groups = []
  for (let y = 0; y < a.h; y++) {
    for (let x = 0; x < a.w; x++) {
      a.tooth[y * a.w + x] += relief * fabric.value((x + .5) / scale, (y + .5) / scale)
    }
  }
  const clothHash = hash(a.tooth)
  // The control borrows all the choices, including the instant of each lift.
  const control = compare && cloth(w, h, scale, ground)
  if (control) control.tooth.set(a.tooth)
  let group, shortened = 0, turned = 0, lifts = 0
  function put(points, colour, width, opts, reading) {
    if (!opts.group) throw Error('Name the passage')
    if (!group || group.name !== opts.group) {
      group = {
        name: opts.group,
        first: a.account.passes + 1,
        start: a.time,
        distance: 0,
        loaded: 0,
      }
      groups.push(group)
    }
    const load = a.account.loaded
    const drawn = a.pores?.drawn, returned = a.pores?.returned
    const r = stroke(a, points, colour, width, observe ? { ...opts, trace: true } : opts)
    if (observe) {
      const weave = a.pores &&
        { drawn: a.pores.drawn - drawn, returned: a.pores.returned - returned }
      observe({ ...r, points, colour, width, opts, reading, weave })
    }
    if (control) {
      const liftAt = r.reason === 'resistance' ? r.distance : Infinity
      const other = stroke(control, points, colour, width, { ...opts, liftAt })
      if (r.distance !== other.distance || r.end !== other.end || r.reason !== other.reason) {
        throw Error('Sealed brush lost the movement at pass ' + r.id)
      }
    }
    if (r.reason === 'resistance') lifts++
    group.distance += r.distance
    group.last = r.id
    group.end = r.end
    group.loaded += a.account.loaded - load
  }
  // A named passage can return to the drawing after a run across the sheet.
  // Unscheduled runs wait until the drawing ends.
  let next = 0, under
  function layUntil(before) {
    while (next < layers.length && layers[next].before === before) {
      under ??= { height: hash(a.z), colour: hash(a.rgb), time: a.time }
      const hand = layers[next++]
      runs(fabric, w, h, hand, (p) => {
        routes.update(JSON.stringify(p))
        if (answer(a, p, hand, put) > 0) shortened++
      })
    }
  }
  draw((points, colour, width, opts) => {
    if (!opts.group) throw Error('Name the passage')
    layUntil(opts.group)
    source.update(JSON.stringify([points, colour, width, opts]))
    if (mixDip) [colour, width, opts] = mixDip(colour, width, opts)
    const path = across(points, width, fabric, turn)
    if (path !== points) turned++
    put(path, colour, width, opts)
  })
  const drawing = source.digest('hex')
  layUntil(undefined)
  if (next < layers.length) throw Error('Missed passage: ' + layers[next].before)
  if (a.time > study.ticks || a.account.loaded > study.charge) {
    throw Error('Over allowance: ' + a.time + ' ticks, ' + a.account.loaded + ' paint')
  }
  const account = {
    study,
    scale,
    move,
    field: digest(new TextEncoder().encode(JSON.stringify(fabric.fans))),
    cloth: clothHash,
    drawing,
    under,
    proposals: routes.digest('hex'),
    turned,
    shortened,
    lifts,
    groups,
    finish: a.time,
    balance: balance(a),
    height: hash(a.z),
    colour: hash(a.rgb),
  }
  return { a, account, control }
}

// Lighting and reduction see only the finished painting.
export function hang(dir, name, painting, factor, extras = false) {
  const { a, account } = painting
  const { w, h } = a
  const files = []
  const save = (label, rgb, n) => {
    const bytes = reduce(rgb, w, h, n)
    files.push(write(dir, name + label + '.png', png(bytes, w / n, h / n)))
    return bytes
  }
  const oil = print(a)
  const small = save('', oil, factor)
  if (painting.control) {
    const other = print(painting.control), sealed = save('-sealed', other, factor)
    let sum = 0, peak = 0
    for (let i = 0; i < small.length; i++) {
      const change = Math.abs(small[i] - sealed[i])
      sum += change
      peak = Math.max(peak, change)
    }
    account.sealed = {
      finish: painting.control.time,
      balance: balance(painting.control),
      oil: hash(other),
      meanAbsoluteChange: sum / small.length,
      peakChange: peak,
    }
  }
  if (factor >= 2) save('-large', oil, factor / 2)
  if (extras && a.pores) {
    const p = a.pores
    files.push(write(dir, name + '-inside.png', png(inside(p), p.cols, p.rows)))
  }
  if (extras) {
    for (const view of ['cast', 'colour', 'strips']) save('-' + view, print(a, view), factor)
  }
  const record = { ...account, oil: hash(oil), files }
  write(dir, name + '.json', new TextEncoder().encode(JSON.stringify(record, null, 2) + '\n'))
  console.log(
    name,
    a.account.passes,
    'passes',
    a.time,
    'ticks',
    Math.round(a.account.loaded),
    'paint',
    account.turned,
    'turned',
    account.shortened,
    'shortened',
    account.lifts,
    'lifts',
  )
  return record
}
