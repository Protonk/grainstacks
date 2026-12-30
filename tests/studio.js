import { advance, compare, example, pair, read, returning } from '../site/studio/score.js'
import { plate } from '../site/studio/oil.js'
import { rods } from '../studio/rods.js'
function check(x) {
  if (!x) throw Error('Failed check')
}
const equal = (a, b) => a.length === b.length && a.every((x, i) => x === b[i])
function finish(run, monitored = false) {
  const pcm = new Float32Array(40)
  let peak = 0
  while (run.a.time < run.end) {
    advance(run, monitored ? pcm : null)
    peak = Math.max(peak, ...pcm)
  }
  if (monitored) check(peak > .05 && peak <= 1)
  return run.a
}
Deno.test('The monitor is a sink. Every receipt follows its source.', () => {
  const a = finish(read(example)), b = finish(read(example), true)
  check(equal(plate(a), plate(b)) && equal(a.z, b.z))
  check(Math.abs(a.stats.paint - a.stats.lift - a.z.reduce((x, y) => x + y, 0)) < .01)
  for (const e of a.trace) {
    if (e.what === 'hear') check(e.at < e.t && e.heard === e.t)
    if (e.what === 'sound') check(e.t === e.start && e.decided < e.start)
  }
  check(a.trace.some((e) => e.what === 'lift' && e.fraction < 1))
})
Deno.test('The catch comes back', () => {
  const result = compare(read(example), read(example.replace('hear brush', 'hear nobody')))
  check(result.first === 32 && result.diff > 80)
})
Deno.test('No retroactive cuts, even in flight', () => {
  const r = read(example), s = read(example.replace('145', '6'))
  for (let i = 0; i < 6; i++) {
    advance(r)
    advance(s)
  }
  check(equal(r.a.z, s.a.z) && JSON.stringify(r.a.trace) === JSON.stringify(s.a.trace))
  const copy = structuredClone(s)
  const a = finish(s)
  check(copy.a.time === 6 && a.stats.notes === 2 && !a.hand)
  check(a.trace.every((e) => e.what !== 'commit' || e.t < 6))
  check(a.trace.some((e) => e.what === 'sound' && e.start > 6))
  check(equal(finish(copy).z, a.z))
  check(compare(read(example), read(example.replace('145', '113'))).first === 115)
})
Deno.test('The prepared ground and the meeting of wires', () => {
  const z = (text) => finish(read(text)).z
  const quiet = z(pair.replaceAll('pluck', '#'))
  for (const f of [114, 120]) check(equal(z(pair.replace('pluck 24 ' + f, '')), quiet))
  check(!equal(z(pair), quiet))
  check(!equal(z(returning), z(returning.replace('pluck', '#'))))
})
Deno.test('Identical readings still leave different obligations', () => {
  const r = read(example)
  while (r.a.time < 110) advance(r)
  const s = structuredClone(r)
  s.a.when.fill(-1000)
  check(equal(plate(r.a, true), plate(s.a, true)))
  check(!equal(finish(r).z, finish(s).z))
  const { solid, fill, open, closed, trueK, filledK } = rods()
  check(open === 4452 && closed === 691 && trueK < filledK)
  for (let i = 0; i < 10000; i++) {
    let z = 29
    while (z >= 0 && !solid[z * 10000 + i]) {
      check(!fill[z * 10000 + i])
      z--
    }
    for (; z >= 0; z--) check(fill[z * 10000 + i])
  }
})
