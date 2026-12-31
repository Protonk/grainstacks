import { hands } from './first-fixtures.js'
import { clamp } from '../site/studio/band.js'
const { sin, cos, hypot, atan2, PI } = Math
export function rgb(s) {
  let n = parseInt(s, 16)
  return [n >> 16, n >> 8 & 255, n & 255]
}
function mix(a, b, t) {
  if (typeof a === 'string') a = rgb(a)
  if (typeof b === 'string') b = rgb(b)
  return a.map((c, i) => c + (b[i] - c) * clamp(t))
}
function line(nodes, x) {
  for (let i = 1; i < nodes.length; i++) {
    const [a, u] = nodes[i - 1], [b, v] = nodes[i]
    if (x <= b) return u + (v - u) * clamp((x - a) / (b - a))
  }
  return nodes.at(-1)[1]
}
const ridge = (x) =>
  line([
    [0, 496],
    [137, 479],
    [209, 491],
    [327, 474],
    [425, 487],
    [526, 457],
    [590, 462],
    [638, 451],
    [666, 453],
    [702, 446],
    [754, 449],
    [802, 466],
    [860, 469],
    [1010, 485],
    [1118, 466],
    [1200, 461],
  ], x)
const foot = (x) => 492 + 27 * sin(x * .006 - 1.1) + 11 * cos(x * .009)
const rise = (x) => 552 - 36 * sin(x * .0049 - .45) + 19 * sin(x * .007 + 1)
const wall = (x) => 578 + (.064 * (x - 837)) + 3 * sin(x * .02)
const bale = [434, 561, 148, 165, 139, -23]
export function landscape(seat, put) {
  let seed = 49411, hand, style
  function rand() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const u = () => rand() - .5, pick = (list) => list[Math.floor(rand() * list.length)]
  function change(s, n) {
    style = s
    hand = hands[style]
    seed = n
  }
  function mark(x, y, len, width, angle, c, body = 1, scatter = 1, curve = null, load = 1) {
    if (typeof c === 'string') c = rgb(c)
    const dx = .5 * len * cos(angle), dy = .5 * len * sin(angle)
    let light = u(), k = hand.scatter * scatter
    const color = c.map((v) => clamp(v + k * (light + .85 * u()), 6, 273))
    put({
      x: x - dx,
      y: y - dy,
      X: x + dx,
      Y: y + dy,
      color,
      width,
      pressure: .73 + .44 * rand(),
      load: hand.load * load * (.68 + rand() * .7),
      bend: curve ?? u() * len * hand.curve,
      seed,
      wipe: style !== 'flat' || rand() < .56,
      hand,
      ticks: Math.max(2, Math.ceil(len / hand.speed)),
      body,
    })
  }
  // Repeated passes across a band. Endpoint and brush width are canvas lengths.
  function pass(top, bottom, width, len, step, colour, angle, body = 1, scatter = 1) {
    for (let y = top; y < bottom; y += width * step) {
      for (let x = -len * .3; x < 1200 + len * .4; x += len * (.26 + .23 * rand())) {
        let X = x + u() * len * .4, Y = y + width * u() * .75
        let c = colour(X, Y)
        if (c) {
          mark(
            X,
            Y,
            len * (.56 + rand() * .97),
            width * (.62 + .79 * rand()),
            angle(X, Y),
            c,
            body,
            scatter,
          )
        }
      }
    }
  }
  change(seat.sky, 2234)
  const blue = (x, y) => {
    let t = y / 510
    let c = t < .58
      ? mix(style === 'flat' ? '2254ad' : style === 'veil' ? '397fc8' : '558ac5', '91c5df', t / .58)
      : mix('91c5df', 'e7e3cb', (t - .58) / .45)
    return mix(c, x < 550 ? '5987c1' : 'f9ead6', .14 * Math.abs(x - 550) / 550)
  }
  const slant = (x, y) => .11 * sin(x * .006 + y * .01) + u() * .15
  for (let k = 0; k < 2; k++) {
    pass(
      -20,
      960,
      76,
      195,
      .38,
      (x, y) => y < 515 ? blue(x, y) : 'd1a264',
      slant,
      1,
      .52,
    )
  }
  if (style === 'veil') {
    for (let k = 0; k < 3; k++) {
      pass(
        -25,
        544,
        53,
        202,
        .41,
        (x, y) => mix(blue(x, y), pick(['9aa4d7', 'c8e7db', 'f6ecd7']), .11),
        () => k === 1 ? .84 + u() * .5 : slant(k, 0),
        .57,
        .7,
      )
    }
  } else if (style === 'broken') {
    pass(
      -10,
      535,
      21,
      56,
      .43,
      blue,
      (x, y) => -.33 + .36 * sin(x * .016 + y * .009) + u() * .8,
      .76,
      .78,
    )
    pass(
      -10,
      521,
      8.7,
      27,
      .52,
      (x, y) => mix(blue(x, y), pick(['bfd0cf', '4c82bf', 'c8b3d6', '76bac5']), rand() * .27),
      (x, y) => .42 * cos(y * .013 + x * .012) + u() * .86,
      .74,
      .85,
    )
  } else {
    pass(
      -40,
      544,
      66,
      171,
      .55,
      (x, y) => mix(blue(x, y), pick(['3668b1', 'ffefd1', '65bdd0']), .33),
      () => -.18 + u() * .38,
      .8,
    )
    pass(-10, 533, 34, 108, .72, (x, y) => rand() < .5 ? blue(x, y) : null, slant, .62)
  }
  change(seat.field, 3238)
  const fine = style === 'broken', bold = style === 'flat', size = hand.scale
  // The blue ridge, the green shelf and a line of tilled strips behind the rise.
  pass(485, 632, 34, 95, .36, () => 'a0a278', slant)
  for (let k = 0; k < 4; k++) {
    const border = [ridge, foot, (x) => 524 + 16 * sin(x * .005), rise][k]
    for (let i = 0; i < 3; i++) {
      let w = [18, 16, 14, 23][k] * Math.sqrt(size)
      for (let x = -50; x < 1260; x += w * (.22 + .48 * rand())) {
        let y = border(x) + w * (1.66 - .59 * i) + u() * 5
        let c = [
          mix(bold ? '5960a1' : '878fb1', 'b4bbc4', .5 + .43 * cos(x * .013)),
          mix(bold ? '145858' : '526d75', 'a0a576', .56 + .48 * sin(x * .022)),
          pick(['a1a055', 'baac61', 'd5b260', 'd8c381', '8e9a66']),
          bold ? 'f8b437' : 'edc86f',
        ][k]
        mark(
          x,
          y,
          w * (2 + rand() * 2),
          w * 1.5,
          atan2(border(x + 15) - border(x - 15), 30) + u() * .17,
          c,
          1.26,
          .82,
        )
      }
    }
  }
  // Ground has a direction in depth. The scythe leaves a second direction.
  function earth(x, y) {
    let d = (y - rise(x)) / 360
    let c = mix(bold ? 'ffe355' : 'f2cf75', bold ? 'ae512b' : 'c08a47', d)
    let fold = sin(y * .047 + .000011 * (x - 610) ** 2 + .008 * x)
    c = mix(c, fold > 0 ? 'ffe191' : '956332', (.16 + .15 * d) * Math.abs(fold))
    if (y > 720) c = mix(c, '917042', .23 + .2 * sin(x * .011))
    return c
  }
  function drift(x, y) {
    return .2 * sin(x * .005 + .8) + .09 * cos(y * .04) + u() * .23
  }
  for (let j = 0; j < 2; j++) {
    pass(495, 950, 37, 127, .4, (x, y) => y > rise(x) + 15 ? earth(x, y) : null, drift)
  }
  pass(
    492,
    945,
    22 * size,
    71 * size,
    .39,
    (x, y) => y > rise(x) + 8 * size ? earth(x, y) : null,
    drift,
    .92,
  )
  for (let i = 0; i < (fine ? 6700 : bold ? 450 : 950); i++) {
    let x = rand() * 1200, y = rise(x) + rand() * 390
    let d = (y - rise(x)) / 360
    let angle = drift(x, y) + (rand() < .33 ? -.6 + u() * .96 : 0)
    let len = (11 + 26 * rand()) * (.65 + d) * Math.sqrt(size)
    let c = mix(
      earth(x, y),
      pick(['fff0ae', 'b85332', 'ac762f', '82783e', 'ffca52', '744d49', 'ffeb8a', 'ad885b']),
      rand() * .77,
    )
    mark(x, y, len, (3 + 9 * rand()) * size, angle, c, .98)
  }
  // Open swaths bending round the knoll
  for (let k = 0; k < 9; k++) {
    let start = 562 + 41 * k, _turn = rand() * 2
    for (let j = 0; j < (fine ? 245 : bold ? 19 : 54); j++) {
      let x = rand() * 1250, y = start + 37 * sin(.004 * x + .13 * k) + u() * (12 + 2 * k)
      if (y < rise(x) + 14) continue
      let c = pick(
        k % 3 === 2
          ? ['b67133', '996337', '805038', '84633f']
          : ['ffe793', 'e19a3f', 'f9cf65', 'ffc945'],
      )
      mark(
        x,
        y,
        (20 + rand() * 63) * size,
        (2 + rand() * 8) * size,
        .14 * cos(.004 * x + .13 * k) + u() * .19,
        mix(earth(x, y), c, bold ? .9 : .6),
        1,
      )
    }
  }
  // Far hedgerow, isolated dark punctuation.
  for (let i = 0; i < 250; i++) {
    let x = rand() * 1240, y = rise(x) - 7 - rand() * 7
    if (x < 153 || x > 717 && x < 808 || x > 1030) {
      mark(
        x,
        y,
        11 + rand() * 24,
        3 + rand() * 10,
        u() * .55,
        pick(['535c4e', '4e6154', '818549', '333f44', '718450']),
        1.2,
      )
    }
  }
  // Build the same skeleton and hanging sprays regardless of brushwork.
  let branches = [], leaves = []
  seed = 77382
  function branch(x, y, X, Y, w, depth) {
    let dx = X - x, dy = Y - y
    branches.push([x + dx / 2, y + dy / 2, hypot(dx, dy) * 1.12, w, atan2(dy, dx)])
    if (depth) {
      for (let j = -1; j <= (rand() < .5 ? 0 : 1); j++) {
        let a = atan2(dy, dx) * .53 - .47 * PI * .5 + (rand() < .5 ? -1 : 1) * (.16 + rand() * .96)
        let l = hypot(dx, dy) * (.48 + rand() * .32)
        let f = .55 + .48 * rand()
        branch(
          x + dx * f,
          y + dy * f,
          x + dx * f + cos(a) * l,
          y + dy * f + sin(a) * l,
          w * .63,
          depth - 1,
        )
      }
    } else {
      for (let k = 0; k < 65; k++) {
        let a = rand() * PI * 2, r = Math.sqrt(rand())
        leaves.push([
          X + r * (x < 250 ? 22 : 26) * cos(a),
          Y + r * (x < 250 ? 16 : 39) * sin(a) + 9 * r,
          a,
          r,
          rand(),
        ])
      }
    }
  }
  for (
    let [x, y, h, lean] of [
      [947, 589, 123, -17],
      [953, 590, 118, 14],
      [954, 589, 92, -38],
      [992, 590, 113, 28],
      [1075, 600, 82, -14],
      [1104, 603, 88, 15],
      [1130, 600, 67, 6],
      [107, 521, 30, -8],
      [145, 518, 38, 3],
      [65, 522, 23, -7],
    ]
  ) {
    branch(x, y, x + lean, y - h, Math.max(4, h * .087), 3)
  }
  for (let [x, y, l, w, a] of branches) {
    mark(x, y, l, w, a, '423939', 1.6, .68, u() * l * .07)
    if (w > 5) mark(x - 1.7, y, l * .82, w * .38, a, 'c6a27a', 1.26, .68, 0)
  }
  for (let [x, y, a, , t] of leaves) {
    if (t > (fine ? .41 : bold ? .077 : .101)) continue
    let lit = sin(a) < -.15 && cos(a) < .68
    const c = pick(
      lit
        ? ['628072', '597462', '90a05d', '879b77', 'b0ac62', '366367']
        : ['253e42', '19393e', '405b4e', '25494b', '4a6765', '3e553e'],
    )
    mark(
      x,
      y,
      (9 + rand() * 13) * (bold ? 1.7 : 1),
      (fine ? 4 : bold ? 14 : 9) * (.6 + rand()),
      1.47 + .45 * cos(a) + u() * .57,
      c,
      1.4,
      .83,
    )
  }
  // Wall winds out of sight round the shoulder.
  for (let j = 0; j < 4; j++) {
    for (let x = 801; x < 1240; x += 6 + size * 5) {
      let y = wall(x), d = (x - 800) / 400
      let c = ['72634d', 'b3a18a', 'f4e5c6', 'fff7da'][j]
      mark(
        x,
        y + [29, 18, 9, 0][j] * (.46 + d),
        25 + size * 25,
        (j === 3 ? 6 : 16) * (.63 + d),
        .05 + u() * .09,
        c,
        1.38,
        .7,
      )
    }
  }
  for (let i = 0; i < 85; i++) {
    let x = 803 + rand() * 408
    mark(
      x,
      wall(x) + 21 + rand() * 22,
      15 + rand() * 47,
      7 + rand() * 13,
      u() * .44,
      pick(['959346', '675737', 'b38148', 'cb9847', 'e2be60']),
      1.2,
    )
  }
  // Long cast, then the seam of contact, each allowed a ragged edge.
  change(seat.hay, 598)
  const [cx, cy, rx, ry, D, E] = bale
  const broken = style === 'broken', flat = style === 'flat'
  for (let k = 0; k < (broken ? 1200 : 235); k++) {
    const t = rand(),
      x = 383 + t * 524,
      y = 704 + 18 * sin(t * 3.4) - 17 * t + u() * 79 * Math.sqrt(sin(t * PI))
    const c = mix(
      pick(['674133', '502f33', '463337', '4a3748', '725046']),
      pick(['a27647', 'a47753', '917144']),
      t * .82,
    )
    mark(x, y, (44 + rand() * 72) * hand.scale, (9 + rand() * 19) * hand.scale, u() * .21, c, 1.24)
  }
  for (let i = 0; i < 103; i++) {
    let f = rand()
    mark(
      406 + f * 200,
      722 - 32 * f + u() * 23,
      61,
      17,
      -.16 + u() * .2,
      mix('301f29', '593538', f),
      1.4,
    )
  }
  // The far rim and flank. Follow the generators, then turn across them.
  const side = (t) => mix(mix('f7bf50', 'ae6227', t * 3.1), flat ? '392044' : '54353b', t ** .91)
  for (let k = 0; k < 4; k++) {
    for (let t = 0; t <= 1; t += .016) {
      let a = PI * (t - .5) - .14, p = k % 2 === 0 ? .69 : .32
      let x = cx + rx * cos(a) + D * p, y = cy + ry * sin(a) + E * p
      mark(x, y, D * .75, 18 + rand() * 11, atan2(E, D) + u() * .075, side(t), 1.5, .82)
    }
  }
  for (let i = 0; i < (broken ? 2200 : flat ? 190 : 510); i++) {
    const t = rand(), a = PI * (t - .5) - .14, p = rand()
    const x = cx + rx * cos(a) + p * D, y = cy + ry * sin(a) + p * E
    let c = mix(
      side(t),
      pick(['fbba52', '703e35', '75464b', '332b40', 'b78338', 'bf5840', '9f7559']),
      rand() * (broken ? .79 : flat ? .62 : .34),
    )
    const cross = rand() < .67
    mark(
      x,
      y,
      (14 + rand() * 44) * hand.scale,
      (4 + rand() * 9) * hand.scale,
      (cross ? a + PI * .5 : -.16) + u() * .34,
      c,
      1.2,
      1,
      cross ? 2 : 0,
    )
  }
  function face(x, y, r) {
    let c = mix('ffe590', 'dc9132', .34 + .27 * x + .37 * y)
    c = mix(c, 'ffdb55', .32)
    if (r > .84) c = mix(c, 'ffef98', .36)
    if (y > .67) c = mix(c, 'bc6231', (y - .67) * 1.8)
    return c
  }
  for (let k = 0; k < 3; k++) {
    for (let y = -.96; y < 1; y += .074) {
      const edge = Math.sqrt(1 - y * y)
      for (let x = -edge + .128; x < edge - .063; x += .16) {
        mark(cx + rx * x, cy + ry * y, 56, 26, u() * .74, face(x, y, hypot(x, y)), 1.25, .6)
      }
    }
  }
  // Wound sheaves. Broken arcs share an eccentric centre, a few go against the grain.
  for (let k = 0; k < (broken ? 3300 : flat ? 220 : 590); k++) {
    const a = rand() * PI * 2, r = Math.sqrt(rand()) * 1.017
    let x = r * cos(a), y = r * sin(a)
    let c = face(x, y, r)
    const bundle = sin(43 * r + sin(a * 3) + a)
    c = mix(c, bundle > .05 ? 'fff2a0' : 'd07e2d', Math.abs(bundle) * .22)
    if (rand() < (broken ? .78 : flat ? .58 : .18)) {
      c = mix(
        c,
        pick([
          'fff3b2',
          'ffcf28',
          'ffaf71',
          'e46e4b',
          'a79d42',
          '886596',
          '82a98a',
          'e98c91',
          'b65138',
          'fff6d7',
          'fda744',
          '875138',
          'fff880',
        ]),
        rand() * (broken ? .96 : flat ? .76 : .43),
      )
    }
    let len = (14 + rand() * 35) * hand.scale
    let angle = a + 1.57 + u() * (r > .87 ? .43 : 1.36)
    mark(
      cx + rx * x,
      cy + ry * y,
      len,
      (5 + rand() * 9) * hand.scale,
      angle,
      c,
      1.07,
      1,
      len * len / (8 * (31 + 155 * r)),
    )
  }
  for (let i = 0; i < (broken ? 1010 : flat ? 43 : 86); i++) {
    const a = rand() * PI * 2, r = rand() < .32 ? 1 + u() * .09 : Math.sqrt(rand())
    let x = r * cos(a), y = r * sin(a)
    const c = pick(['fff3ad', 'ffffcf', 'ffa523', 'c36633', 'ffe46c', 'ac5931', 'ffe795'])
    mark(
      cx + x * rx,
      cy + y * ry,
      7 + rand() * 24,
      (1.3 + rand() * 3) * (flat ? 3.6 : 1),
      a + 1.52 + u() * .97,
      c,
      1.25,
      1,
      u() * 5,
    )
  }
  // Half-buried fibres and long loose straw at the seam.
  for (let i = 0; i < (broken ? 470 : flat ? 47 : 116); i++) {
    let x = 340 + rand() * 365, y = 729 + u() * 21 - 22 * (x - 432) / 300
    if (x > 444 && x < 640 && rand() < .58) continue
    let c = pick(['f3cb76', 'aa672d', '623427', 'e2aa42', 'c98848', 'af6d42'])
    mark(x, y, 13 + rand() * 35, (2 + 5 * rand()) * (flat ? 1.8 : 1), u() * .89, c, 1.1)
  }
  // A few ears break the shadow and return the bale to the stubble.
  for (let i = 0; i < (fine ? 1800 : bold ? 260 : 170); i++) {
    let x = rand() * 1200, y = 710 + rand() * 202
    let c = pick(['fed36e', 'ffe089', 'a55b32', 'c37938', 'efd289', '957543', '764636', 'e49539'])
    if (y < 748 && x > 368 && x < 855 && rand() < .84) continue
    mark(x, y, (9 + rand() * 26) * size ** .42, (2 + rand() * 5) * size, -.47 + u() * 1.84, c, 1.04)
  }
}
