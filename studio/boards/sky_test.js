import { deepStrictEqual as same, equal, notEqual } from 'node:assert/strict'
import { print } from './brush.js'
import { digest } from './save.js'
import { protectedAreas, sit, sittings } from './sky.js'

Deno.test('the roll, the horizon and the crown survive a change of sky', () => {
  const summaries = {}
  for (const [name, instruction] of Object.entries(sittings)) {
    const { a } = sit(.6, instruction)
    const oil = print(a)
    summaries[name] = {
      areas: protectedAreas(a, oil),
      strips: digest(print(a, 'strips')),
      colour: digest(print(a, 'colour')),
      height: digest(new Uint8Array(a.z.buffer)),
      finish: a.time,
      load: a.account.loaded,
      oil: digest(oil),
    }
  }
  const original = summaries['01'], short = summaries['04'], light = summaries['05']
  for (const s of Object.values(summaries)) same(s.areas, original.areas)
  for (const name of ['05', '06', 'cloth']) {
    equal(summaries[name].finish, short.finish)
    equal(summaries[name].load, short.load)
  }
  for (const [a, b] of [[original, summaries.sweep], [short, summaries.cloth]]) {
    equal(a.strips, b.strips)
    notEqual(a.colour, b.colour)
    notEqual(a.height, b.height)
  }
  notEqual(light.strips, summaries.cloth.strips)
  notEqual(light.strips, summaries['06'].strips)
  equal(new Set(Object.values(summaries).map((s) => s.oil)).size, 6)
})
