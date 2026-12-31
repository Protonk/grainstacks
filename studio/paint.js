import { cloth, plate } from '../site/studio/wet.js'
import { players, tick } from '../site/studio/duet.js'
import { balance } from '../site/studio/wall.js'
import { field } from './survey.js'
import { sit } from './painter.js'
import { hands, room, seats } from './fixtures.js'
const [
  factor = '1',
  which = '123',
  folder = 'work',
  limit,
  sample,
  mode = 'ordinary',
  hand,
  ensemble,
] = Deno.args
const s = Number(factor)
if (
  !(s > 0 && Number.isInteger(s * 900) && Number.isInteger(s * 1200)) || !/^[123]+$/.test(which)
) throw Error('Expected a scale and a selection from 123')
const controls = {
  ordinary: {},
  deaf: { listen: false },
  alone: { voices: 0 },
  rest: { voices: 0, drive: false },
  fixed: { adapt: false },
  dry: { mobile: false },
  slow: { slow: true },
  dump: { load: 'dump' },
  open: { load: 'open' },
}
if (!Object.hasOwn(controls, mode)) throw Error(mode)
Deno.mkdirSync(folder, { recursive: true })
const read = field()
for (const id of which) {
  const seat = { ...seats[id - 1] }
  if (hand && hand !== '-') {
    if (!Object.hasOwn(hands, hand)) throw Error('Unknown hand')
    seat.hand = hand
  }
  if (ensemble && ensemble !== '-') {
    if (!/^[123]$/.test(ensemble)) throw Error('Unknown ensemble')
    seat.players = seats[ensemble - 1].players
  }
  const cut = Number(!limit || limit === '-' ? seat.stop : limit)
  if (!Number.isInteger(cut) || cut < 1) throw Error('Invalid cut')
  const a = cloth(1200 * s, 900 * s, { scale: s, ...room, ...seat.players, ...controls[mode] })
  a.players = players(a.score)
  if (mode === 'ordinary') {
    a.strips = new Uint8ClampedArray(a.w * a.h * 3)
    for (let i = 0; i < a.w * a.h; i++) a.strips.set([211, 169, 130], 3 * i)
  }
  const step = () => {
    if (a.time === Number(sample) || sample === 'cut' && a.time === cut) {
      const base = folder + '/' + id + '-at-' + sample
      Deno.writeFileSync(base + '-cast.rgb', new Uint8Array(plate(a, true).buffer))
      for (const key of ['tooth', 'z']) {
        Deno.writeFileSync(base + '-' + key + '.f32', new Uint8Array(a[key].buffer))
      }
    }
    tick(a, cut)
  }
  const rounds = sit(a, hands[seat.hand], read, cut, step)
  const stoppedLooking = a.time
  while (a.time < cut) step()
  const atCut = {
    strokes: a.stats.strokes,
    notes: a.stats.notes,
    hand: a.hand ? { age: a.hand.age, remaining: a.hand.remaining, ticks: a.hand.p.ticks } : null,
    purse: { ...a.purse },
    stores: [...a.wall.stores],
    ledger: { ...a.wall.ledger },
    balance: balance(a.wall),
    players: a.players.map(({ pending, delivery, review, effort, due }) => ({
      effort,
      due,
      pending: [...pending],
      delivery,
      review,
    })),
  }
  for (let j = 0; j < 200; j++) step()
  if (a.strips) Deno.writeFileSync(folder + '/' + id + 'strip.rgb', new Uint8Array(a.strips.buffer))
  for (const name of ['oil', 'cast']) {
    Deno.writeFileSync(
      folder + '/' + id + name + '.rgb',
      new Uint8Array(plate(a, name === 'cast').buffer),
    )
  }
  Deno.writeTextFileSync(
    folder + '/' + id + '.json',
    JSON.stringify(
      {
        seat,
        room,
        mode,
        scale: s,
        rounds,
        cut,
        stoppedLooking,
        atCut,
        ticks: a.time,
        ...a.stats,
        purse: a.purse,
        ledger: a.wall.ledger,
        residual: balance(a.wall),
        players: a.players.map(({ i, effort, due, delivery }) => ({ i, effort, due, delivery })),
      },
      null,
      2,
    ),
  )
}
