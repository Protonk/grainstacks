// Separate from the colour drawing. Consecutive rows start at different
// places on each partial ring. A space in a line leaves the cloth alone.
const { cos, sin, PI, min } = Math
const rad = PI / 180
const phrases = [
  [1, .52, .76, -.54, 1.18, .85, -.25, .56, 1.05, .59, -1.55],
  [.48, .73, 1.2, -.33, .68, -1.7, .43, .84, .62, 1.15, -.54],
  [1.5, -.3, .7, .94, .64, -1.32, .52, .87, -.42, .58],
  [.84, .58, -.72, .49, 1.34, -.77, .84, 1.04, .68, -1.2],
]
const shapes = {
  thread: [.11, .68, 1, .64, .04],
  flake: [.51, .93, 1.08, .94, .36],
  bud: [.16, .62, 1, .84, .12],
  block: [.78, 1, 1, .95, .85],
}

export function runs(fabric, w, h, hand, paint) {
  const { width, length, pitch, tip, lean = 0, offset = 0 } = hand
  if (!(pitch > 0 && width > 0 && length > 0 && shapes[tip])) {
    throw Error('Check the travelling brush')
  }
  for (const [n, f] of fabric.fans.entries()) {
    const { x, y, reach, spread, heading } = f
    const span = spread * rad, first = (heading - spread / 2) * rad
    let row = n + offset, radius = .27 * reach + offset * .17 * pitch
    while (radius < 1.92 * reach) {
      const band = radius / reach
      const envelope = min(1, (2.03 - band) * 1.68, band * 2.4)
      const phrase = phrases[row % phrases.length]
      const clockwise = row % 2 === 0
      let arc = length * (row % 4) * .23, i = row + n
      const extent = radius * span
      while (arc < extent) {
        const beat = phrase[i++ % phrase.length]
        const start = arc
        const len = min(extent - start, Math.abs(beat) * length)
        arc += len + length * (i % 3 === 1 ? .24 : .09)
        if (beat < 0 || len < length * .21) continue
        const theta = first + (start + len * .5) / radius
        const px = x + radius * cos(theta), py = y + radius * sin(theta)
        const margin = len + width
        if (px < -margin || py < -margin || px > w + margin || py > h + margin) continue
        const weight = envelope * min(1, 3 * sin((theta - first) / span * PI)) *
          min(1, .4 + .89 * fabric.bearing(px, py, width).strength)
        if (weight < (hand.minWeight ?? .16)) continue
        const size = width * (.52 + .48 * weight) * (.72 + .28 * beat)
        const slope = lean * (i % 3 === 0 ? -1 : .6)
        const bend = (i % 2 === 0 ? .17 : -.19) * size
        const points = shapes[tip].map((t, k) => {
          const u = k / 4 - .5
          const r = radius + u * slope * size + bend * (1 - 4 * u * u)
          const angle = theta + len / radius * u
          return [x + r * cos(angle), y + r * sin(angle), t]
        })
        paint({
          points: clockwise ? points : points.reverse(),
          width: size,
          weight,
          voice: i + n + row,
        })
      }
      radius += pitch * [1, .83, 1.18, .78, 1.41][row++ % 5]
    }
  }
}
