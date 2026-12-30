// Prepare once per thickness. Let direct contact die away, then give each fork
// a single pluck of the same strength. Measure the first mode for 400 ms.
import { advance, read } from '../site/studio/score.js'
import { player } from '../site/studio/band.js'
for (const layers of [0, 1, 2, 4, 8]) {
  const ground = read(`players voices 0
room gain 1 tuning 116
brush 140 blue 1 1
${'draw 12 120 388 120 30\nwait 8\n'.repeat(layers)}
stop 650`)
  const start = layers * 38 + 140
  while (ground.a.time < start) advance(ground)
  const peaks = []
  for (const hz of [102, 110, 116]) {
    const run = structuredClone(ground), p = player('wire', 16, 1, 1, [0], .65)
    p.next = Infinity
    p.pending.push({ start, hz })
    run.a.band.people.push(p)
    let peak = 0
    for (let j = 0; j < 20; j++) {
      advance(run)
      peak = Math.max(peak, run.a.band.modes[0].peak)
    }
    peaks.push(peak.toFixed(4))
  }
  console.log(layers, (116 / Math.sqrt(1 + ground.a.band.modes[0].mass)).toFixed(2), ...peaks)
}
