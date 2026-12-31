// A survey in picture coordinates. One scene, sampled by every hand.
// Each reading is incident RGB and a projected local tangent.
const { sin, cos, atan2, sqrt, PI, hypot } = Math
export function dice(seed) {
  return () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296)
}
const mix = (a, b, f) => a.map((c, i) => c + (b[i] - c) * Math.max(0, Math.min(f, 1)))
export function field() {
  const w = 1200, h = 900, light = new Uint8ClampedArray(w * h * 3), angle = new Float32Array(w * h)
  const rand = dice(7312), u = () => rand() - .5
  function set(x, y, col, a) {
    if (x < 0 || x >= w || y < 0 || y >= h) return
    const i = Math.floor(y) * w + Math.floor(x)
    angle[i] = a
    light.set(col, 3 * i)
  }
  function stalk(x, y, dx, dy, r, c) {
    const a = atan2(dy, dx), n = Math.ceil(hypot(dx, dy))
    for (let j = 0; j <= n; j++) {
      const b = 1 - j / n
      for (let k = -r; k <= r; k++) set(x + dx * b - k * sin(a), y + dy * b + k * cos(a), c, a)
    }
  }
  const rise = (x) => 550 - 38 * sin(x * .0049 - .45) + 19 * sin(x * .007 + 1)
  const wall = (x) => 571 + .057 * (x - 804) + 3 * sin(x * .019)
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) {
      const horizon = 476 + 16 * sin(.017 * x) + 9 * sin(.031 * x) + 5 * sin(.061 * x)
      let c = mix([54, 119, 190], [189, 218, 222], y / 480)
      c = mix(c, [255, 235, 201], .24 * (x / 1200 + (y / 510) ** 3))
      let a = 0
      if (y > horizon) c = mix([104, 116, 158], [184, 169, 167], .36 + .24 * sin(.017 * x))
      if (y > 508 + 16 * cos(x * .011)) {
        c = mix([44, 89, 88], [162, 165, 97], .5 + .39 * sin(.024 * x + .027 * y))
      }
      if (y > 529 + 11 * sin(x * .017)) {
        c = mix([107, 125, 60], [225, 181, 85], .58 + .39 * cos(.062 * x + .03 * y))
      }
      const d = (y - rise(x)) / 355
      if (d >= 0) {
        const furrow = y - 34 * sin(.0046 * x + .0009 * y)
        a = -.16 * cos(.0046 * x + .0009 * y)
        c = mix([247, 207, 98], [172, 99, 46], d)
        const row = sin(furrow * .141) + .67 * sin(.048 * furrow)
        c = mix(c, row > 0 ? [255, 230, 147] : [97, 64, 37], Math.abs(row) * .24)
      }
      set(x, y, c, a)
    }
  }
  // Standing stubble and the rows of cut straw. Scale varies with depth.
  for (let j = 0; j < 63000; j++) {
    const x = rand() * w, d = rand(), y = rise(x) + d * 410
    const len = (.18 + d) * (4 + rand() * 25),
      a = rand() < .35 ? -1.13 + u() : .18 * cos(x * .0046) + u() * .85
    stalk(
      x,
      y,
      len * cos(a),
      len * sin(a),
      d * 1.15,
      [[255, 232, 155], [255, 196, 75], [196, 116, 47], [135, 75, 45], [242, 161, 66], [
        122,
        108,
        48,
      ]][Math.floor(rand() * 6)],
    )
  }
  function branch(x, y, a, len, r, n) {
    const dx = cos(a) * len, dy = sin(a) * len
    stalk(x, y, dx, dy, r, [53, 44, 43])
    if (r > 2) stalk(x - 1, y, dx, dy, r * .33, [172, 142, 106])
    if (n > 0) {
      for (let j = 0; j < 3; j++) {
        const f = .58 + .42 * rand()
        branch(
          x + f * dx,
          y + f * dy,
          .6 * a - .4 * PI / 2 + (j - 1) * .74 + u() * .55,
          len * (.42 + .36 * rand()),
          r * .62,
          n - 1,
        )
      }
    } else {
      for (let j = 0; j < 82; j++) {
        const t = rand() * 2 * PI, R = sqrt(rand()), L = 8 + rand() * 9
        const shade = .45 + .54 * sin(t + .68) + u() * .5
        const c = mix([138, 160, 95], [22, 53, 53], shade)
        stalk(x + R * 23 * cos(t), y + R * 24 * sin(t), 6 * cos(t) + u() * 7, L, 1 + rand(), c)
      }
    }
  }
  for (
    const [x, y, l, s] of [
      [81, 526, 24, .1],
      [132, 529, 32, -.18],
      [944, 586, 124, -.18],
      [960, 587, 96, .24],
      [1015, 591, 116, .07],
      [1097, 595, 77, -.11],
      [1146, 603, 65, .3],
    ]
  ) {
    branch(x, y, -PI / 2 + s, l, l * .046, 3)
  }
  for (let x = 797; x < w; x++) {
    const k = (x - 797) / 403
    for (let j = 0; j < 19 + 19 * k; j++) {
      set(
        x,
        wall(x) + j,
        j < 5 ? [255, 247, 214] : j < 14 + 11 * k ? [239, 221, 184] : [126, 101, 76],
        .07,
      )
    }
  }
  // A single projected light. The shadow follows the shoulder to the right.
  for (let y = 650; y < 770; y++) {
    for (let x = 375; x < 930; x++) {
      const t = (x - 375) / 555
      if (Math.abs(y - 706 + 17 * t) < 47 * sqrt(sin(t * PI))) {
        set(x, y, mix([49, 30, 41], [145, 96, 49], t), -.045)
      }
    }
  }
  const cx = 434, cy = 561, rx = 148, ry = 165, D = 139, E = -23
  for (let y = 344; y < 735; y++) {
    for (let x = 271; x < 735; x++) {
      const X = (x - cx) / rx, Y = (y - cy) / ry, r = hypot(X, Y), a = atan2(Y, X)
      if (r <= 1) {
        const c = mix([255, 238, 146], [230, 151, 42], .31 + .26 * X + .38 * Y)
        set(x, y, mix(c, [173, 84, 37], Math.max(0, Y - .72) * 1.4), a + PI / 2)
      } else {
        const u = D / rx, v = E / ry, k = u * u + v * v, b = X * u + Y * v
        const delta = b * b - k * (r * r - 1)
        if (delta < 0 || b < 0) continue
        const f = (b - sqrt(delta)) / k
        if (f > 1) continue
        const ny = Y - f * v, nx = X - f * u
        const c = mix(mix([110, 57, 43], [69, 37, 49], ny), [237, 157, 55], (-ny - .42) * 1.75)
        set(x, y, c, atan2(ny, nx) + PI / 2)
      }
    }
  }
  // Project individual fibres, independent of the hand that may see them.
  for (let j = 0; j < 17000; j++) {
    const a = rand() * 2 * PI, r = sqrt(rand()), v = a + PI / 2 + u() * .95
    const x = cx + rx * r * cos(a), y = cy + ry * r * sin(a)
    const L = 3 + rand() * 14
    const base = (Math.floor(x) + w * Math.floor(y)) * 3
    const c = light.slice(base, base + 3)
    const col = rand() < .6 ? [255, 235, 146] : rand() < .75 ? [198, 100, 37] : [140, 94, 65]
    stalk(
      x,
      y,
      L * cos(v),
      L * sin(v),
      .45 + rand() * .8,
      mix(Array.from(c), col, .15 + .62 * rand()),
    )
  }
  return (x, y) => {
    const i = Math.max(0, Math.min(h - 1, Math.floor(y))) * w +
      Math.max(0, Math.min(w - 1, Math.floor(x)))
    return { color: [light[i * 3], light[i * 3 + 1], light[i * 3 + 2]], angle: angle[i] }
  }
}
