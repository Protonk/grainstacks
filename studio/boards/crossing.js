// One brush width to the right, or the same ridge again.
// Edit the two movements independently. Both use half-millimetre drawing units.
import { balance, cloth, dip, follow, stroke, wait, wipe } from './brush.js'
import { curve } from './drawing.js'
import { save } from './save.js'

export const study = {
  width: 320,
  height: 152,
  scale: 3,
  ground: 'e3b985',
  ridge: { x: 128, width: 44, colour: '21476a', load: 145 },
  pass: { width: 29, colour: 'fff0a1', load: 105, step: 4, rise: .055 },
}

export function ready(s, shift = 0) {
  const a = cloth(s.width, s.height, s.scale, s.ground)
  const r = s.ridge, x = r.x + shift
  stroke(
    a,
    curve([[x - 6, 12, .62], [x, 60, 1], [x - 3, 109, 1], [x + 15, 141, .6]]),
    r.colour,
    r.width,
    { body: 1.45, load: r.load },
  )
  wipe(a)
  dip(a, s.pass.colour, s.pass.width, s.pass.load)
  return a
}

export function across(a, s, listen = true) {
  const { step, rise } = s.pass
  return follow(a, [[18, 88], [186, 72], [303, 69, .73]], {
    step,
    rise: listen ? rise : Infinity,
    trace: true,
  })
}

export function exercise(s = study) {
  const start = ready(s)
  const variants = [structuredClone(start), start, ready(s, s.ridge.width)]
  const records = variants.map((v, i) => across(v, s, i !== 0))
  const finish = Math.max(...records.map((r) => r.end))
  return variants.map((a, i) => {
    wait(a, finish - a.time)
    return {
      a,
      name: ['complete', 'lift', 'shift'][i],
      record: { pass: records[i], finish, balance: balance(a) },
    }
  })
}
if (import.meta.main) {
  const dir = Deno.args[0] ?? 'work/crossing'
  const reports = {}
  for (const { a, name, record } of exercise()) {
    const files = save(dir, name, a)
    reports[name] = { ...record, files }
    console.log(name, record.pass.reason, record.pass.distance, 'drawing units')
  }
  Deno.writeTextFileSync(dir + '/crossing.json', JSON.stringify({ study, reports }, null, 2) + '\n')
}
