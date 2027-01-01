// Colours are mixed in the same display RGB used by the first studio.
export function mix(a, b, t) {
  const x = parseInt(a, 16), y = parseInt(b, 16)
  let c = 0
  for (const k of [16, 8, 0]) {
    const p = (x >> k) & 255, q = (y >> k) & 255
    c = c * 256 + Math.round(p + Math.max(0, Math.min(1, t)) * (q - p))
  }
  return c.toString(16).padStart(6, '0')
}

// Interpolate a drawn line and, if specified, its width at each knot.
// The result is an instruction to the hand. It supplies no pigment.
export function curve(points, n = 8) {
  const out = []
  const dims = points.some((p) => p.length === 3) ? 3 : 2
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i - 1] ?? points[i], b = points[i], c = points[i + 1], d = points[i + 2] ?? c
    for (let j = 0; j < n; j++) {
      const t = j / n
      const point = []
      for (let k = 0; k < dims; k++) {
        const x = b[k] ?? 1, y = c[k] ?? 1
        const u = (y - (a[k] ?? 1)) / 2, v = ((d[k] ?? 1) - x) / 2
        const z = x + t * (u + t * (3 * (y - x) - 2 * u - v + t * (u + v - 2 * (y - x))))
        point.push(k === 2 ? Math.max(0, z) : z)
      }
      out.push(point)
    }
  }
  out.push(points.at(-1))
  return out
}
