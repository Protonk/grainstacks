// GPL-3.0-or-later. Clock correction adapted 2026-12-30 from Mode Collapse,
// ambient/musician.py (notice and relax). See studio/revisions and sources.
export const dt = .02, rate = 2000, frames = 40
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(x, b))
export function player(name, period, lead, latency, part, decay) {
  return {
    name,
    own: period,
    period,
    lead,
    latency,
    part,
    decay,
    next: lead + 2,
    n: 0,
    inbox: [],
    last: {},
    pending: [],
    x: 0,
    v: 0,
    hz: 110,
  }
}
export function band(
  { pace = 16, ring = 1, tuning = 116, gain = 1, listen = true, voices = 2, arrive = 0 } = {},
) {
  return {
    gain,
    listen,
    arrive,
    people: [
      player('copper', pace, 5, 2, [110, 0, 165, 147, 110, 0, 98, 131, 0, 147, 0], ring * .52),
      player('gut', pace * 1.49, 8, 3, [220, 196, 0, 247, 165, 0, 220, 294, 262], ring * .71),
    ].slice(0, voices),
    modes: [tuning, tuning * 1.423, tuning * 1.91].map((hz) => ({
      hz,
      x: 0,
      v: 0,
      mass: 0,
      shape: 0,
      peak: 0,
    })),
    room: 0,
  }
}
export function shape(i, x, y) {
  return Math.sin(Math.PI * x * (i == 1 ? 2 : 1)) * Math.sin(Math.PI * y * (i == 2 ? 2 : 1))
}
export function observe(b, who, at) {
  for (let p of b.people) {
    if (p.name !== who && (who !== 'brush' || b.listen) && at >= b.arrive) {
      p.inbox.push({ who, at, heard: at + p.latency })
    }
  }
}
function decisions(b, t, open, log) {
  for (let p of b.people) {
    if (t < b.arrive) continue
    if (t === b.arrive) p.next += t
    while (p.inbox.length && p.inbox[0].heard <= t) {
      const o = p.inbox.shift()
      if (!open) continue
      const late = o.at - p.next - Math.round((o.at - p.next) / p.period) * p.period
      const beats = clamp((o.at - (p.last[o.who] ?? -100)) / p.period)
      const phase = 1 - (1 - (o.who === 'brush' ? .32 : .19)) ** beats
      p.last[o.who] = o.at
      p.next = Math.max(t + p.lead, p.next + late * phase)
      p.period = clamp(p.period + .068 * beats * late, p.own * .8, p.own * 1.22)
      log('hear', p.name, { ...o, late, next: p.next })
    }
    if (open && t >= Math.round(p.next) - p.lead) {
      const hz = p.part[p.n++ % p.part.length]
      const note = { hz, start: t + p.lead, decided: t, meant: p.decay }
      if (hz) {
        p.pending.push(note)
        log('commit', p.name, note)
      } else log('rest', p.name, {})
      p.next += p.period
      p.period = p.own * (p.period / p.own) ** .86
    }
    if (p.pending[0]?.start === t) {
      const note = p.pending.shift()
      // One course. Re-fretting arrests the old vibration.
      p.hz = note.hz
      p.x = 0
      p.v = 1
      observe(b, p.name, t)
      log('sound', p.name, note)
    }
  }
}
// Semi-implicit oscillators, frequency prewarped for the sample interval.
// v is velocity divided by angular frequency. Frame transducer sees room + scrape.
export function play(b, t, open, drag, out, log) {
  decisions(b, t, open, log)
  for (const p of b.people) {
    p.k = 2 * Math.sin(Math.PI * p.hz / rate)
    p.loss = Math.exp(-2 / (p.decay * rate))
  }
  for (const m of b.modes) {
    m.k = 2 * Math.sin(Math.PI * m.hz / Math.sqrt(1 + m.mass) / rate)
    m.loss = Math.exp(-(15 + 28 * m.mass + drag * m.shape * m.shape * 52) / rate)
    m.peak = 0
  }
  for (let j = 0; j < frames; j++) {
    let s = 0
    for (let p of b.people) {
      p.v = (p.v - p.k * p.x) * p.loss
      p.x += p.k * p.v
      s += p.x
    }
    const rasp = b.gain === 0 ? 0 : drag * (j === 0 ? .7 : 0)
    b.room = .72 * b.room + .28 * s
    let bridge = 0
    for (let m of b.modes) {
      m.v = (m.v - m.k * m.x + .012 * b.gain * b.room + rasp * m.shape) * m.loss
      m.x += m.k * m.v
      m.peak = Math.max(m.peak, Math.abs(m.v))
      bridge += m.v
    }
    if (out) out[j] = Math.tanh(.24 * s + .11 * bridge + .28 * rasp)
  }
}
