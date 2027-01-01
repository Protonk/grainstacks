// The roll, sitting I. Drawing and paint up to the fork are identical.
import { balance, cloth, dip, follow, print, stroke, wait, wipe } from './brush.js'
import { land } from './land.js'
import { hay, wisp } from './hay.js'
import { png, reduce } from './print.js'
import { digest, save, write } from './save.js'

export const order = {
  drawing: [1200, 900],
  ground: 'd9ae78',
  ticks: 150000,
  charge: 22000000,
  last: { slot: 32, step: 4, rise: .055 },
  returns: { '01': 'rest', '02': 'complete', '03': 'feel' },
}

export function before(scale, study = order, air, prepare) {
  const a = cloth(...study.drawing, scale, study.ground)
  prepare?.(a)
  const passages = []
  function put(points, hex, width, opts) {
    const { group } = opts
    if (!group) throw Error('Name the passage')
    let part = passages.at(-1)
    if (part?.group !== group) {
      part = { group, first: a.account.passes + 1, start: a.time, loaded: 0, drawn: 0 }
      passages.push(part)
    }
    const load = a.account.loaded
    const r = stroke(a, points, hex, width, opts)
    part.last = r.id
    part.until = r.end
    part.loaded += a.account.loaded - load
    part.drawn += r.distance
  }
  land(put, air)
  hay(put)
  const requests = []
  wisp((points, hex, width, opts) => requests.push({ points, hex, width, opts }))
  if (requests.length !== 1) throw Error('Reserve exactly one movement')
  const [last] = requests
  wipe(a)
  dip(a, last.hex, last.width, last.opts.load)
  if (a.time + study.last.slot > study.ticks || a.account.loaded > study.charge) {
    throw Error('Field exceeds allowance')
  }
  return { a, passages, last, study }
}

export function answer(parent, slot) {
  const { last, study } = parent
  const move = study.returns[slot]
  if (!['rest', 'complete', 'feel'].includes(move)) throw Error('Unknown return')
  const a = structuredClone(parent.a)
  const finish = a.time + study.last.slot
  const pass = move === 'rest' ? null : follow(a, last.points, {
    ...last.opts,
    step: study.last.step,
    rise: move === 'feel' ? study.last.rise : Infinity,
    trace: true,
  })
  if (a.time > finish) throw Error('Last movement exceeds its slot')
  wait(a, finish - a.time)
  return { a, pass }
}

function block(rgb, w, x, y, width, height) {
  const out = new Uint8Array(3 * width * height)
  for (let row = 0; row < height; row++) {
    const i = 3 * (x + w * (y + row))
    out.set(rgb.subarray(i, i + width * 3), row * width * 3)
  }
  return out
}

export function returnPrint(dir, parent, slot, factor, raw = false) {
  const { a, pass } = answer(parent, slot)
  const { w, h, scale } = a
  const files = []
  const saveImage = (name, data, width, height) =>
    files.push(write(dir, name + '.png', png(data, width, height)))
  const rgb = print(a)
  saveImage(slot, reduce(rgb, w, h, factor), 720, 540)
  if (factor >= 2) saveImage(slot + '-large', reduce(rgb, w, h, factor / 2), 1440, 1080)
  // One sample for one sample, upper left measured from the whole frame.
  const window = [300, 650, 300, 140].map((x) => Math.round(x * scale))
  saveImage(slot + '-detail', block(rgb, w, ...window), window[2], window[3])
  if (slot === '02') {
    for (const kind of ['strips', 'cast', 'colour']) {
      saveImage(slot + '-' + kind, reduce(print(a, kind), w, h, factor), 720, 540)
    }
  }
  if (raw) save(dir + '/raw', slot, a)
  const key = {
    slot,
    pass,
    finish: a.time,
    balance: balance(a),
    window,
    files,
    rgb: digest(rgb),
    thickness: digest(new Uint8Array(a.z.buffer)),
  }
  console.log(slot, pass?.reason ?? 'rest', pass?.distance ?? 0, 'units', a.time, 'ticks')
  return key
}

if (import.meta.main) {
  const [dir = 'work/field', size = 'fine', keep = 'prints'] = Deno.args
  if (!['fine', 'proof', 'coarse'].includes(size) || !['prints', 'raw'].includes(keep)) {
    throw Error('Expected directory, fine / proof / coarse, prints / raw')
  }
  const factor = { fine: 4, proof: 2, coarse: 1 }[size]
  const start = performance.now()
  const parent = before(factor * .6)
  const { a, last, passages, study } = parent
  const returns = Object.keys(study.returns).map((slot) =>
    returnPrint(dir, parent, slot, factor, keep === 'raw')
  )
  const key = {
    study,
    width: a.w,
    height: a.h,
    scale: a.scale,
    passes: a.account.passes,
    ready: a.time,
    last,
    passages,
    returns,
  }
  write(dir, 'field.json', new TextEncoder().encode(JSON.stringify(key, null, 2) + '\n'))
  console.log(
    'Completed',
    a.account.passes,
    'common passes in a run of',
    ((performance.now() - start) / 1000).toFixed(2),
    'seconds',
  )
}
