// One radial measurement of the Freeboard pool, used twice as a relief under the paint.
import taps from './taps.json' with { type: 'json' }

// x, y in the drawing. Reach in drawing units per metre of pool. Both centres are above the sheet.
export const fans = [
  { x: 240, y: -120, reach: 294, strength: 1 },
  { x: 1050, y: -170, reach: 341, strength: .8 },
]

export function ring(metres) {
  const r = metres * 1000 / taps.stepMM, i = Math.floor(r), f = r - i
  const z = taps.riseUM
  return i >= z.length - 1 ? 0 : ((1 - f) * z[i] + f * z[i + 1]) / 1000
}

export function height(x, y, centres = fans) {
  if (y >= 296) return 0
  let h = 0
  for (const fan of centres) {
    const r = Math.hypot(x - fan.x, y - fan.y) / fan.reach
    h += fan.strength * ring(r)
  }
  // Ease off as we approach the pale strip above the crown.
  const t = Math.min(1, (296 - y) / 76)
  return h * t * t * (3 - 2 * t)
}

// Gain in model height per millimetre of the signed water reading.
export function raise(a, gain, centres = fans) {
  if (!Number.isFinite(gain) || gain < 0 || gain > .035) throw Error('Check relief')
  if (!gain) return
  const { w, h, tooth, scale } = a
  for (let y = 0; y < h && (y + .5) / scale < 296; y++) {
    for (let x = 0; x < w; x++) {
      tooth[y * w + x] += gain * height((x + .5) / scale, (y + .5) / scale, centres)
    }
  }
}

// Offer the painter a direction across the prevailing slope at the middle
// of a short stroke. Keep the length, width, bend and charge of the gesture.
export function turn(points, width, gain, centres = fans) {
  if (gain === 0) return points
  const [x, y] = points[Math.floor(points.length / 2)]
  if (y >= 244) return points
  const reading = (u, v) => height(u, v, centres)
  const d = width / 2
  const gx = (reading(x + d, y) - reading(x - d, y)) / width
  const gy = (reading(x, y + d) - reading(x, y - d)) / width
  const [x0, y0] = points[0], [x1, y1] = points.at(-1)
  const across = Math.atan2(-gx, gy) - Math.atan2(y1 - y0, x1 - x0)
  // Either way along the contour works. Take the smaller turn.
  const weight = Math.min(1, (244 - y) / 80) * Math.min(1, gain * Math.hypot(gx, gy) * 1150)
  const angle = Math.atan(Math.tan(across)) * weight
  if (!angle) return points
  const c = Math.cos(angle), s = Math.sin(angle)
  return points.map((
    [u, v, ...sizes],
  ) => [x + (u - x) * c - (v - y) * s, y + (u - x) * s + (v - y) * c, ...sizes])
}
