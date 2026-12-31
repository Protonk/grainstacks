// Paint in the weave has its own colour and drying clock. A tuft can wet
// one side of a small opening and another can borrow from the other side.
// Store volumes in drawing units. A cell can span several print samples.
export const linen = { pitch: 2.5, capacity: .065, seal: 4.2, life: 280 }

export function stretch(a, { pitch, capacity, seal, life } = linen) {
  if (
    a.time || a.pores || ![pitch, capacity, seal, life].every((v) => Number.isFinite(v) && v > 0)
  ) {
    throw Error('Stretch a fresh support with positive spacing, capacity, closure and drying time')
  }
  const cols = Math.ceil(a.w / a.scale / pitch), rows = Math.ceil(a.h / a.scale / pitch)
  const size = cols * rows, volume = () => new Float64Array(size)
  const room = volume()
  // Alternate the broader gaps by one warp on successive pairs of rows.
  const openings = [1, .68, .92, .43, .83, .5, .77]
  const index = (k) => Math.floor((k + .5) / a.scale / pitch)
  const x = Uint32Array.from({ length: a.w }, (_, i) => index(i))
  const y = Uint32Array.from({ length: a.h }, (_, j) => index(j) * cols)
  for (let j = 0; j < rows; j++) {
    const h = Math.min(pitch, a.h / a.scale - j * pitch)
    for (let i = 0; i < cols; i++) {
      const w = Math.min(pitch, a.w / a.scale - i * pitch)
      const gap = openings[(i + 3 * (j % 2) + Math.floor(j / 2)) % openings.length]
      room[j * cols + i] = capacity * w * h * gap
    }
  }
  a.pores = {
    cols,
    rows,
    seal,
    life,
    x,
    y,
    room,
    stored: volume(),
    wet: volume(),
    when: volume(),
    stain: new Float64Array(3 * size),
    red: volume(),
    green: volume(),
    blue: volume(),
    drawn: 0,
    returned: 0,
    blocked: 0,
  }
}

// Called once per new contact. Only the mobile fraction can pass back
// into the brush. The rest stays below the surface when this cell dries.
export function feel(a, q, i, old, push) {
  const p = a.pores
  if (old >= p.seal) {
    p.blocked++
    return null
  }
  const j = p.x[i % a.w] + p.y[Math.floor(i / a.w)]
  const open = (1 - old / p.seal) ** 2
  if (p.when[j] !== a.time) {
    p.wet[j] *= Math.exp((p.when[j] - a.time) / p.life)
    p.when[j] = a.time
  }
  const damp = open * p.wet[j] / p.room[j]
  // Only lift a small share of this cell's mobile paint per square unit.
  const pickup = p.wet[j] * Math.min(1, .38 * open * push / (a.scale * a.scale))
  if (pickup > 0) {
    q.m += pickup
    const f = pickup / q.m
    q.r += (p.red[j] - q.r) * f
    q.g += (p.green[j] - q.g) * f
    q.b += (p.blue[j] - q.b) * f
    p.stain[3 * j] -= p.red[j] * pickup
    p.stain[3 * j + 1] -= p.green[j] * pickup
    p.stain[3 * j + 2] -= p.blue[j] * pickup
    p.wet[j] -= pickup
    p.stored[j] -= pickup
    p.returned += pickup
    a.account.picked += pickup
  }
  return { j, open, damp }
}

export function sink(a, q, contact, give) {
  const { j, open } = contact, p = a.pores
  const s2 = a.scale * a.scale
  const vacant = Math.max(0, p.room[j] - p.stored[j])
  // A loaded stroke passes over more of the gaps. Thin paint finds them.
  const draw = Math.min(vacant, .18 * open * give / s2, vacant * open * .062 / ((.12 + give) * s2))
  if (draw > 0) {
    p.stain[3 * j] += q.r * draw
    p.stain[3 * j + 1] += q.g * draw
    p.stain[3 * j + 2] += q.b * draw
    p.wet[j] += draw
    p.stored[j] += draw
    p.drawn += draw
    const f = draw / p.wet[j]
    p.red[j] += (q.r - p.red[j]) * f
    p.green[j] += (q.g - p.green[j]) * f
    p.blue[j] += (q.b - p.blue[j]) * f
  }
  return give - draw * s2
}

export function stores(a) {
  const p = a.pores
  let inside = 0, wet = 0, capacity = 0
  for (let j = 0; j < p.stored.length; j++) {
    inside += p.stored[j]
    capacity += p.room[j]
    wet += p.wet[j] * Math.exp((p.when[j] - a.time) / p.life)
  }
  return {
    cols: p.cols,
    rows: p.rows,
    capacity,
    inside,
    wet,
    drawn: p.drawn,
    returned: p.returned,
    blocked: p.blocked,
  }
}

// View the stain in register. One pixel per opening, over warm paper.
// This reads both the dry and the mobile paint. It never touches the oil.
export function inside(p) {
  const paper = [244, 234, 211]
  const out = new Uint8ClampedArray(p.stain.length)
  for (let j = 0; j < p.stored.length; j++) {
    const amount = p.stored[j]
    const opacity = 1 - Math.exp(-3 * amount / p.room[j])
    for (let k = 0; k < 3; k++) {
      const pigment = amount > 0 ? p.stain[3 * j + k] / amount : 0
      out[3 * j + k] = paper[k] + (pigment - paper[k]) * opacity
    }
  }
  return out
}
