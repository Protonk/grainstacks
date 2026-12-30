import { take, tick, world } from './oil.js'
import { player } from './band.js'
const paints = {
  butter: [255, 213, 93],
  lake: [191, 76, 62],
  blue: [77, 143, 185],
  chalk: [255, 245, 204],
}
export function read(text) {
  const score = { log: true }, paths = [], strings = []
  let brush = {}, time = 0, cut = 250
  for (let line of text.split('\n')) {
    let [verb, ...args] = line.split('#')[0].trim().split(/\s+/)
    if (!verb) continue
    const number = (i) => {
      let n = +args[i]
      if (!Number.isFinite(n) || n < 0) throw Error(line)
      return n
    }
    switch (verb) {
      case 'brush':
        brush = {
          width: number(0),
          color: paints[args[1]],
          load: number(2),
          pressure: number(3),
          wipe: !paths.length || !!brush.wipe,
        }
        if (!Object.hasOwn(paints, args[1]) || !brush.width || !brush.load || brush.width > 200) {
          throw Error(line)
        }
        break
      case 'wipe':
        brush.wipe = true
        break
      case 'draw': {
        let ticks = number(4)
        if (
          number(1) > 240 || number(3) > 240 || !brush.color || !Number.isInteger(ticks) ||
          !ticks || ticks > 1000 || args.slice(0, 4).some((x) => !(x >= 0 && x <= 400))
        ) throw Error(line)
        paths.push({
          ...brush,
          x: number(0),
          y: number(1),
          X: number(2),
          Y: number(3),
          ticks,
          start: time,
          seed: paths.length + 11,
          until: args[5],
        })
        time += ticks
        brush.wipe = false
        break
      }
      case 'pluck': {
        const start = number(0), hz = number(1)
        if (
          start > 5000 || !Number.isInteger(start) || hz < 30 || hz > 550 || strings.length >= 8
        ) throw Error(line)
        strings.push({ start, hz })
        break
      }
      case 'wait':
        if (!Number.isInteger(number(0))) throw Error(line)
        time += number(0)
        break
      case 'stop':
        cut = number(0)
        break
      case 'hear':
        score.listen = args[0] === 'brush'
        break
      case 'room':
      case 'players':
        for (let i = 0; i < args.length; i += 2) {
          let key = args[i]
          if (!'tuning gain yield set skin pace voices ring arrive feed'.split(' ').includes(key)) {
            throw Error(line)
          }
          score[key] = number(i + 1)
        }
        break
      default:
        throw Error(line)
    }
  }
  if (
    (score.voices !== undefined && ![0, 1, 2].includes(score.voices)) ||
    ![cut, time, score.arrive ?? 0].every((x) => Number.isInteger(x) && x <= 5000) ||
    !(score.pace === undefined || score.pace >= 5) || score.ring === 0 || score.set === 0 ||
    score.tuning > 400
  ) throw Error('Check the clock and room')
  const a = world(400, 240, score)
  for (const { start, hz } of strings) {
    const p = player('wire' + a.band.people.length, 25, 0, 1, [0], score.ring ?? .45)
    p.next = Infinity
    p.pending.push({ start, hz, decided: -1, meant: p.decay })
    a.band.people.push(p)
  }
  return {
    a,
    paths,
    cut,
    end: Math.max(
      cut,
      ...strings.map((s) => s.start + 1),
      ...paths.filter((p) => p.start < cut).map((p) => p.start + p.ticks),
    ) + 110,
  }
}
export function advance(run, samples) {
  const { a, paths, cut } = run
  if (a.time >= run.end) return
  const p = paths.find((p) => p.start === a.time)
  if (p && (p.manual || a.time < cut)) take(a, p)
  tick(a, cut, samples)
}
export function compare(left, right) {
  const l = structuredClone(left), r = structuredClone(right)
  let first = null, at = null, diff = 0
  if (l.a.time !== r.a.time) throw Error('Start together')
  while (l.a.time < l.end || r.a.time < r.end) {
    advance(l)
    advance(r)
    if (!first) {
      for (let i = 0; i < l.a.z.length; i++) {
        if (l.a.z[i] !== r.a.z[i]) {
          first = l.a.time
          at = [i % 400, Math.floor(i / 400)]
          break
        }
      }
    }
  }
  for (let i = 0; i < l.a.z.length; i++) diff += Math.abs(l.a.z[i] - r.a.z[i])
  return { first, at, diff, left: l.a, right: r.a }
}
export const example = `room tuning 116 gain 1 yield 0.28 skin 38 set 100
players pace 16 ring 1 voices 2 arrive 0
hear brush
brush 89 blue 0.8 1
draw 26 104 374 126 42
wait 13
brush 48 butter 0.12 1
draw 348 104 28 162 42 skip
wipe
wait 17
brush 22 chalk 0.48 0.94
draw 70 168 319 65 51
stop 145`
export const pair = `room gain 1 yield 0.29 skin 70 tuning 116
players voices 0
brush 45 butter 0.85 0.9
draw 130 108 264 125 15
pluck 24 120
pluck 24 114
stop 85`
export const returning = `room gain 1 yield 0.13 skin 84 set 420
players voices 0
brush 90 blue 0.72 1
draw 10 110 390 110 40
pluck 45 116
wait 175
brush 35 chalk 0.36 1
draw 330 65 45 160 49
stop 270`
