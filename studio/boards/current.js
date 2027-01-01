import { ring } from './ripple.js'

// One sheet, 1200 × 900. Each fan uses the same measured three-tap profile.
// Centre x, y. Drawing units per metre, weight, direction and full opening
// in degrees. Zero points right and positive angles turn down the sheet.
export const sources = [
  // Wide arcs from beyond the edges.
  [132, -89, 295, .85, 80, 195],
  [1098, -208, 418, .83, 128, 166],
  [1224, 322, 235, .9, 207, 180],
  [539, 445, 303, .64, 25, 151],
  [-138, 758, 333, 1, -25, 170],
  [721, 1028, 355, .95, -95, 194],
  [1217, 965, 251, .95, -132, 136],

  // Shorter turns where the sweeps cross.
  [499, 43, 158, .65, 151, 223],
  [306, 329, 125, .88, 229, 184],
  [401, 287, 193, .74, 47, 173],
  [701, 107, 126, .81, -14, 218],
  [842, 436, 139, .84, -87, 205],
  [997, 784, 181, .84, -71, 170],
  [617, 796, 126, .79, -123, 216],
  [384, 631, 148, .75, 163, 238],
  [14, 496, 117, .91, -17, 164],

  // Leave room between groups of fine rings.
  [52, 192, 63, .57, -32, 211],
  [318, 64, 62, .67, 115, 158],
  [532, 260, 75, .74, -59, 228],
  [724, 199, 43, .62, 155, 203],
  [1036, 95, 79, .72, 122, 201],
  [1187, 263, 41, .64, 225, 175],
  [1089, 368, 103, .71, 163, 183],
  [922, 492, 66, .64, -36, 252],
  [865, 561, 50, .5, 65, 191],
  [1208, 654, 94, .71, 199, 185],
  [937, 873, 61, .58, 209, 238],
  [688, 804, 74, .67, -12, 233],
  [548, 486, 66, .73, 138, 191],
  [423, 444, 38, .56, 26, 241],
  [296, 546, 72, .74, -108, 162],
  [193, 594, 58, .71, 120, 190],
  [354, 823, 89, .66, -36, 170],
  [63, 894, 68, .79, -31, 202],
].map(([x, y, reach, weight, heading, spread]) =>
  Object.freeze({ x, y, reach, weight, heading, spread })
)
Object.freeze(sources)

function fan({ x, y, reach, weight, heading, spread }) {
  const angle = heading * Math.PI / 180, half = spread * Math.PI / 360
  const u = Math.cos(angle), v = Math.sin(angle), edge = Math.cos(half)
  const skirt = Math.cos(.58 * half) - edge
  const radius = 2.4 * reach // The last sample in taps.json is at 2.4 metres.
  function read(X, Y) {
    const a = X - x, b = Y - y, d2 = a * a + b * b
    if (!d2 || d2 >= radius * radius) return 0
    const d = Math.sqrt(d2)
    const t = Math.min(1, ((a * u + b * v) / d - edge) / skirt)
    if (t <= 0) return 0
    const r = d / reach
    // Fade the cut edges and the tip, give the distant crests more weight.
    const envelope = t * t * (3 - 2 * t) * Math.min(1, r * 4)
    return weight * envelope * (.32 + .67 * r + .4 * r * r) * ring(r)
  }
  return { x, y, radius, read }
}

// Accumulate at one-unit spacing once. Read between samples bilinearly.
function sheet() {
  const apron = 160, w = 1201 + 2 * apron, h = 901 + 2 * apron
  const fans = sources.map(fan)
  const grid = new Float64Array(w * h)
  for (const { x, y, radius, read } of fans) {
    const left = Math.max(0, Math.ceil(x - radius + apron))
    const right = Math.min(w, Math.ceil(x + radius + apron))
    const bottom = Math.min(h, Math.ceil(y + radius + apron))
    for (let j = Math.max(0, Math.ceil(y - radius + apron)); j < bottom; j++) {
      for (let i = left; i < right; i++) {
        grid[j * w + i] += read(i - apron, j - apron)
      }
    }
  }
  // Compress overlaps smoothly into a signed unit interval for the cloth.
  const press = (z) => z / Math.sqrt(11 + z * z)
  for (let i = 0; i < grid.length; i++) grid[i] = press(grid[i])
  function get(x, y) {
    if (x >= 0 && y >= 0 && x < w && y < h) return grid[y * w + x]
    let z = 0
    for (const { read } of fans) z += read(x - apron, y - apron)
    return press(z)
  }
  return (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j
    const a = i + apron, b = j + apron
    const top = (1 - u) * get(a, b) + u * get(a + 1, b)
    const base = (1 - u) * get(a, b + 1) + u * get(a + 1, b + 1)
    return top + (base - top) * v
  }
}

let relief

// Take the largest centred crop with this aspect. Translate the whole sheet
// together in local drawing units, including the directions offered to a brush.
export function current(width, height, dx = 0, dy = 0) {
  if (![width, height, dx, dy].every(Number.isFinite) || width <= 0 || height <= 0) {
    throw new RangeError('Expected positive dimensions and a finite translation')
  }
  const scale = Math.min(1200 / width, 900 / height)
  const read = relief ??= sheet()
  const X = (x) => (x - dx - width / 2) * scale + 600
  const Y = (y) => (y - dy - height / 2) * scale + 450
  const fans = sources.map((s) => ({
    ...s,
    x: (s.x - 600) / scale + width / 2 + dx,
    y: (s.y - 450) / scale + height / 2 + dy,
    reach: s.reach / scale,
  }))
  function value(x, y) {
    return read(X(x), Y(y))
  }
  // The structure tensor of four slopes across a brush. Use their common
  // tangent (in radians, modulo pi) even on opposite sides of a crest.
  function bearing(x, y, size) {
    const u = X(x), v = Y(y), d = Math.max(2, size * scale / 2)
    const a = read(u - d, v - d), b = read(u, v - d), c = read(u + d, v - d)
    const e = read(u - d, v), f = read(u, v), g = read(u + d, v)
    const i = read(u - d, v + d), j = read(u, v + d), k = read(u + d, v + d)
    let xx = 0, xy = 0, yy = 0
    function slope(p, q, r, s) {
      const x = p - q + r - s, y = p + q - r - s
      xx += x * x
      xy += x * y
      yy += y * y
    }
    slope(a, b, e, f)
    slope(b, c, f, g)
    slope(e, f, i, j)
    slope(f, g, j, k)
    const angle = .5 * Math.atan2(-2 * xy, yy - xx)
    // Ease off at crossings and on nearly level stretches.
    const strength = Math.hypot(2 * xy, yy - xx) / (xx + yy + (.054 * d) ** 2)
    return { angle, strength }
  }
  return { value, bearing, fans }
}
