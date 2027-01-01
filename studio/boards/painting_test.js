import { deepEqual, equal, notEqual, ok, throws } from 'node:assert/strict'
import { paint } from './painting.js'

const wash = {
  name: 'wash',
  before: 'tip',
  tip: 'flake',
  pitch: 7,
  length: 18,
  width: 4,
  lean: .55,
  body: .13,
  load: 16,
  resist: .82,
  blend: .2,
  dishes: [['77bdcd', .19]],
}
const study = {
  ground: 'fffdf9',
  size: [176, 132],
  relief: .075,
  turn: .76,
  layers: [wash],
  ticks: 16000,
  charge: 120000,
}

// The same two strokes with and without a strong edge in the way.
function line(put) {
  put([[84, 8], [84, 123]], '0b2632', 38, { group: 'bank' })
  put([[39, 98], [54, 85]], 'ea7c44', 6, { group: 'tip' })
}

Deno.test('a colour change checks the brush, leaving the sheet and intended movements alone', () => {
  const dark = paint(study, line).account
  const pale = paint(study, line, 1, { mixDip: (_c, w, o) => ['fffdf9', w, o] }).account
  for (const key of ['cloth', 'drawing', 'field', 'proposals']) equal(dark[key], pale[key])
  ok(dark.shortened > pale.shortened)
  ok(dark.groups[1].distance < pale.groups[1].distance)
  notEqual(dark.colour, pale.colour)
  deepEqual(dark.groups.map((g) => g.name), ['bank', 'wash', 'tip'])
  equal(dark.under.time, dark.groups[0].end)
})

Deno.test('moving the support changes contact before a crossing and preserves the drawing', () => {
  const a = paint(study, line).account, b = paint(study, line, 1, { move: [16, -7] }).account
  equal(a.drawing, b.drawing)
  notEqual(a.field, b.field)
  notEqual(a.cloth, b.cloth)
  notEqual(a.under.height, b.under.height)
  notEqual(a.proposals, b.proposals)
  notEqual(a.colour, b.colour)
  ok(a.turned > 0)
  ok(Math.abs(a.balance.error) < .01)
  ok(Math.abs(a.balance.transferError) < .01)
  deepEqual(paint(study, line).account, a)
})

Deno.test('an unplaced crossing or an unaffordable visit fails before printing', () => {
  throws(
    () => paint({ ...study, layers: [{ ...wash, before: 'missing' }] }, line),
    /Missed passage/,
  )
  throws(() => paint({ ...study, ticks: 1 }, line), /Over allowance/)
  throws(() => paint({ ...study, charge: 1 }, line), /Over allowance/)
})
