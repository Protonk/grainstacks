import { plate, take, tick, world } from '../site/studio/oil.js'
import { landscape } from './field.js'
import { room, seats } from './first-fixtures.js'
const [factor = '1', which = '123', folder = 'work', limit, sample] = Deno.args
const s = Number(factor)
if (
  !(s > 0 && Number.isInteger(s * 900) && Number.isInteger(s * 1200)) || !/^[123]+$/.test(which)
) throw Error('Expected a scale and a selection from 123')
Deno.mkdirSync(folder, { recursive: true })
for (let id of which) {
  const seat = seats[id - 1], cut = Number(limit ?? seat.stop)
  const a = world(1200 * s, 900 * s, { ...room, ...seat.players })
  let count = 0
  const step = (boundary) => {
    if (a.time === Number(sample)) {
      const base = folder + '/' + id + '-at-' + sample
      Deno.writeFileSync(base + '-cast.rgb', new Uint8Array(plate(a, true).buffer))
      // On a graph, each downward ray returns the interval [tooth, tooth+z].
      for (const key of ['tooth', 'z']) {
        Deno.writeFileSync(base + '-' + key + '.f32', new Uint8Array(a[key].buffer))
      }
    }
    tick(a, boundary)
  }
  landscape(seat, (path) => {
    if (a.time >= cut) return
    const { hand, body, ...p } = path
    for (let k of ['x', 'y', 'X', 'Y', 'bend', 'width']) p[k] *= s
    a.score.feed = hand.body * body
    a.score.cover = hand.cover
    take(a, p)
    count++
    while (a.hand) step(cut)
    step(cut)
  })
  const lifted = a.time
  for (let j = 0; j < 250; j++) step(0)
  for (let name of ['oil', 'cast']) {
    let path = folder + '/' + id + name + '.rgb'
    Deno.writeFileSync(path, new Uint8Array(plate(a, name === 'cast').buffer))
  }
  Deno.writeTextFileSync(
    folder + '/' + id + '.json',
    JSON.stringify(
      {
        seat,
        cut,
        count,
        lifted,
        ticks: a.time,
        ...a.stats,
        mass: a.band.modes.map((m) => m.mass),
      },
      null,
      2,
    ),
  )
}
