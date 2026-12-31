import { cloth, local, prime } from './wet.js'
import { common, order, plan, players, tick } from './duet.js'
import { balance } from './wall.js'
export const hues = {
  blue: [84, 141, 171],
  butter: [249, 202, 90],
  chalk: [249, 230, 177],
  lake: [178, 69, 43],
}
export const example = `hand work 0.12 charge 19 tolerance 78
wall tuning 116 yield 0.016 capacity 0.09
strings pace 15 effort 8 ring 1
draw 6 231 64 146 160 39 butter
draw 36 177 157 258 92 31 blue
draw 67 172 158 241 62 23 chalk
draw 97 222 85 152 167 18 butter
draw 128 181 93 241 172 12 blue
draw 152 176 127 240 104 9 chalk
stop 163`
export function line(t, x, y, X, Y, width, color, manual = false) {
  return {
    at: t,
    x,
    y,
    width,
    color,
    manual,
    angle: Math.atan2(Y - y, X - x),
    ticks: Math.max(1, Math.round(Math.hypot(Y - y, X - x) / common.speed)),
    seed: t + 471,
  }
}
export function join(text = example, options = {}) {
  const score = { log: true }, paths = []
  let cut = 163
  for (const row of text.split('\n')) {
    const [word, ...v] = row.split('#')[0].trim().split(/\s+/)
    if (!word) continue
    if (word === 'draw') {
      const [at, x, y, X, Y, w] = v.slice(0, 6).map(Number)
      if (
        v.length !== 7 || !Object.hasOwn(hues, v[6]) || ![x, X].every((x) => x >= 0 && x <= 400) ||
        ![y, Y].every((y) => y >= 0 && y <= 240) ||
        !(w > 0 && w <= 130 && Number.isInteger(at) && at >= 0 && at < 1500)
      ) throw Error(row)
      paths.push(line(at, x, y, X, Y, w, hues[v[6]]))
    } else if (word === 'stop') {
      cut = +v[0]
      if (v.length !== 1 || !Number.isInteger(cut) || cut < 1 || cut > 1500) throw Error(row)
    } else if (['strings', 'hand', 'wall'].includes(word)) {
      for (let i = 0; i < v.length; i += 2) {
        const key = v[i], n = +v[i + 1]
        const fields = {
          strings: ['pace', 'effort', 'ring'],
          hand: ['work', 'charge', 'tolerance'],
          wall: ['tuning', 'yield', 'capacity'],
        }
        if (!fields[word].includes(key) || !(n >= .00001 && n <= 400) || key === 'pace' && n < 9) {
          throw Error(row)
        }
        score[key] = n
      }
    } else throw Error(row)
  }
  Object.assign(score, options)
  const a = cloth(400, 240, score)
  for (let y = 0; y < a.h; y++) {
    for (let x = 0; x < a.w; x++) {
      const d = x - 200 - 9 * Math.sin(y / 54)
      prime(a, x, y, .39 + .57 * Math.exp(-d * d / 54), d < 0 ? hues.butter : hues.blue)
    }
  }
  a.players = players(score)
  return {
    text,
    a,
    paths: paths.sort((a, b) => a.at - b.at),
    cut,
    cursor: 0,
    end: cut + 175,
    keys: [],
  }
}
export function advance(run, out) {
  const { a, cut, paths } = run
  if (a.time >= run.end) return
  if (a.time < cut) {
    for (const key of run.keys) {
      if (key.t === a.time && a.players[key.i]) {
        order(a, key.i, key.hz, key.work, a.time + a.players[key.i].lead)
      }
    }
    if (!a.hand && paths[run.cursor]?.at <= a.time && a.score.painter !== false) {
      const p = paths[run.cursor++]
      plan(a, p, { ...common, charge: a.score.charge ?? 19, tolerance: a.score.tolerance ?? 78 })
    }
  }
  if (a.time === cut) run.atCut = report(a)
  tick(a, cut, out)
}
export function report(a) {
  let ridge = 0, separation = 0, unjoined = 0
  for (let y = 65; y < 165; y++) {
    const x = Math.round(200 + 9 * Math.sin(y / 54)),
      l = local(a, x - 12, y),
      r = local(a, x + 12, y)
    separation += Math.abs(l.color[0] - r.color[0]) / 100
    const q = local(a, x, y)
    ridge += Math.abs(q.z - (l.z + r.z) / 2) / 100
    if (Math.abs(q.color[0] - r.color[0]) < 10 || Math.abs(q.color[0] - l.color[0]) < 10) unjoined++
  }
  return {
    ridge,
    separation,
    unjoined,
    canReturn: a.purse.work >= .025 && a.purse.paint >= 171 && a.purse.medium >= 32.49,
    pending: a.players.map((p) => p.pending.slice()),
    stroke: a.hand ? { age: a.hand.age, charge: a.hand.remaining } : null,
    hand: a.purse.work,
    rag: a.purse.rag,
    ledger: { ...a.wall.ledger },
    balance: balance(a.wall),
    strings: a.players.map((p) => ({ effort: p.effort, due: p.due, delivery: p.delivery })),
  }
}
// Interventions start at a common instant. Compare at equal times,
// including a full release interval for the later conductor.
export function compare(base, change = {}, earlier = 0) {
  const left = structuredClone(base), right = structuredClone(base)
  if (!Number.isInteger(earlier) || earlier < 0 || right.cut - earlier < right.a.time) {
    throw Error('Choose a cut after the fork.')
  }
  right.cut -= earlier
  if (change.load) right.a.wall.load = change.load
  if (change.voices === 0) {
    if (right.a.time) throw Error('Remove players at the beginning of a sitting.')
    right.a.players = []
  }
  Object.assign(right.a.score, change)
  let first = null, at = null, diff = 0
  while (left.a.time < left.end) {
    advance(left)
    advance(right)
    if (first === null) {
      for (let i = 0; i < left.a.z.length; i++) {
        if (left.a.z[i] !== right.a.z[i]) {
          first = left.a.time
          at = [i % left.a.w, Math.floor(i / left.a.w)]
          break
        }
      }
    }
  }
  for (let i = 0; i < left.a.z.length; i++) diff += Math.abs(left.a.z[i] - right.a.z[i])
  return { first, at, diff, left, right }
}
