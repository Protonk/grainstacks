import { dice } from './survey.js'
import { plan, tick } from '../site/studio/duet.js'
import { distance, local } from '../site/studio/wet.js'
// A shared box of optical mixtures. Select a nearby alternative,
// then mix toward the observed colour. No passage names enter this decision.
const box = [
  '205897',
  '8898ba',
  '4f95d0',
  '75c3d5',
  'e8e0cd',
  'bfb7cd',
  '275652',
  '95a461',
  '312538',
  '65343c',
  'ae602b',
  '917b3c',
  'ecad35',
  'ffe786',
  'fff5cf',
  'e17e69',
  'f5be83',
  '86998a',
  'a57988',
].map((s) => [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16)))
function mix(c, u, hand) {
  const options = box.map((col) => [distance(c, col) * (1 + u() * .8) + 8, col]).sort((a, b) =>
    a[0] - b[0]
  )
  const chip = options[Math.floor((u() + .5) ** 2 * 5)][1]
  const f = hand.scatter * (.33 + .8 * (u() + .5))
  return c.map((v, i) => v + (chip[i] - v) * f)
}
export function sit(a, hand, read, cut, step = () => tick(a, cut), record = null) {
  const random = dice(220337), u = () => random() - .5
  const rounds = []
  for (const width of hand.widths) {
    const before = a.time
    const stride = width * hand.pitch
    const rows = Array.from({ length: Math.ceil(910 / stride) }, (_, i) => i)
    // On the last round this hand revisits spaced rows after they set.
    if (hand.interleave && width === hand.widths.at(-1)) {
      rows.sort((a, b) => a % hand.interleave - b % hand.interleave)
    }
    for (const row of rows) {
      const sign = row % 2 ? -1 : 1
      for (let k = -width * 2; k < 1200 + width; k += stride * 2.1) {
        if (a.time >= cut || a.purse.work < .00024) break
        const x = sign === 1 ? k + stride * u() : 1200 - k + stride * u(),
          y = row * stride + stride * u()
        const observed = read(x, y)
        const samples = [observed]
        for (let j = 0; j < 4; j++) samples.push(read(x + width * u(), y + width * u()))
        const color = [0, 1, 2].map((i) => samples.reduce((sum, s) => sum + s.color[i], 0) / 5)
        const contrast = Math.max(...samples.map((q) => distance(q.color, color)))
        const here = local(a, x * a.scale, y * a.scale)
        const need = distance(here.color, color)
        const extent = width * (2.3 + u() * .92)
        // Finish wide regions while the edge is wet. Reinspect a difficult
        // interval with a narrower tool in the next round.
        const angle = observed.angle + hand.turn * u() + (sign < 0 ? Math.PI : 0)
        const spread = width * (.81 + .47 * random())
        const tool = {
          ...hand,
          speed: width * .62,
          charge: width * hand.charge,
          cost: .0024 + .000028 * width,
        }
        const path = {
          x: x - .46 * extent * Math.cos(angle),
          y: y - .46 * extent * Math.sin(angle),
          angle,
          color: mix(color, u, hand),
          width: spread,
          seed: Math.floor(random() * 1e8),
          bend: hand.turn * u(),
          ticks: Math.max(2, Math.round(extent / tool.speed)),
        }
        if (
          a.score.adapt !== false && width < hand.widths[0] && here.z > .08 &&
          need + .27 * contrast < hand.threshold * 1.42
        ) {
          a.stats.skips++
          continue
        }
        if (!plan(a, path, tool)) continue
        record?.(path)
        while (a.hand && a.time < cut) step()
        if (a.time < cut) step()
      }
      if (a.time >= cut || a.purse.work < .00024) break
    }
    rounds.push({ width, start: before, end: a.time, work: a.purse.work, paint: a.purse.paint })
    if (a.time >= cut || a.purse.work < .00024) break
  }
  return rounds
}
