// Looking a little uphill. Work in half millimetres on the 1200 × 900 drawing.
// The colour we give the brush is the colour in the dish.
import { curve, mix } from './drawing.js'

const { sin, cos, hypot, atan2 } = Math

function brush(put, group, load) {
  return (hex, width, points, body = 1) => put(points, hex, width, { group, load, body })
}

// Come down on one corner of the brush, turn, then let the hairs draw together.
function touch(draw, c, w, x, y, dx, dy, bow = 0, body = 1) {
  const d = hypot(dx, dy)
  const points = [
    [x, y, .53],
    [x + .35 * dx - bow * dy / d, y + .35 * dy + bow * dx / d, 1],
    [x + .68 * dx - .7 * bow * dy / d, y + .68 * dy + .7 * bow * dx / d, .89],
    [x + dx, y + dy, .21],
  ]
  draw(c, w, points, body)
}

export function sky(put) {
  const wash = brush(put, 'sky', 1800)
  for (let y = -20; y <= 545; y += 22) {
    const c = y < 275
      ? mix('3064b0', '86c6e5', (y + 20) / 295)
      : mix('86c6e5', 'ffeac2', (y - 275) / 215)
    const wave = 15 * sin((y + 57) / 119)
    const sweep = curve([[-55, y + wave], [219, y - 4], [609, y - wave], [1020, y - 7], [
      1260,
      y + 6,
    ]])
    wash(c, 88, y % 4 ? sweep : sweep.reverse(), 1.25)
  }
  // Deep cobalt above, threads of pink in the south. Leave the middle very still.
  const scumble = brush(put, 'high-air', 830)
  for (
    const [x, y, dx, dy, bow, w, c] of [
      [-40, 31, 440, -22, 19, 85, '494e96'],
      [365, 61, 532, -81, 6, 63, '54b0d8'],
      [1028, 47, -578, 25, -5, 48, '5f68b2'],
      [1229, 136, -525, -24, 8, 53, '98cde9'],
      [565, 112, -441, 3, -14, 34, '416eb2'],
      [-40, 160, 372, -21, 8, 29, '72ccdc'],
      [252, 187, 322, -19, 8, 30, '96cfdc'],
      [595, 136, 285, -23, 3, 25, 'adcbe2'],
      [876, 183, 427, -30, -6, 52, 'aecfdc'],
      [1047, 198, -396, -1, 13, 25, '75cddf'],
      [203, 215, -246, 15, -6, 23, '8eaddd'],
      [811, 253, 429, -6, 13, 30, 'd5ebdf'],
      [-26, 295, 413, 3, -1, 38, 'acdedf'],
      [421, 315, -317, 11, -6, 11, 'dfd6e5'],
      [927, 307, 327, -16, -4, 41, 'f7e1d7'],
      [557, 359, 378, -21, -7, 17, 'f8e9d2'],
      [865, 385, -330, -3, 1, 14, 'ffddc4'],
      [83, 387, 361, -9, 7, 21, 'fff5dc'],
      [461, 415, -504, 18, -7, 18, 'ffddc1'],
      [-10, 459, 315, -8, 3, 13, 'ffdcba'],
    ]
  ) {
    touch(scumble, c, w, x, y, dx, dy, bow, .24)
    touch(scumble, c, w * .27, x + dx * .18, y - .43 * w, dx * .76, dy * .77, bow * .6, .21)
  }
}

function hills(put) {
  const draw = brush(put, 'hills', 1750)
  function bank(points, width, c, pale) {
    const crest = curve(points)
    draw(c, width, crest.map(([x, y]) => [x, y + .57 * width]), 1.3)
    draw(c, width * .76, crest.map(([x, y]) => [x, y + width]), 1.2)
    draw(mix(c, pale, .28), width * .45, crest.map(([x, y]) => [x, y + width * .22]))
  }
  bank(
    [[-50, 474], [91, 456], [170, 454], [245, 468], [316, 464], [478, 480]],
    74,
    'afaca0',
    'ffe2ad',
  )
  bank(
    [
      [108, 498],
      [282, 469],
      [351, 470],
      [475, 458],
      [621, 443],
      [779, 427],
      [830, 434],
      [947, 451],
      [1100, 448],
      [1250, 433],
    ],
    80,
    'b6a9b8',
    'ffccbb',
  )
  bank(
    [
      [-55, 482],
      [90, 475],
      [157, 483],
      [212, 484],
      [330, 463],
      [425, 472],
      [543, 459],
      [635, 455],
      [712, 441],
      [752, 447],
      [821, 462],
      [889, 464],
      [1056, 479],
      [1172, 458],
      [1250, 452],
    ],
    63,
    '777fa8',
    'c7bfd2',
  )
  touch(draw, 'afa1bb', 8, 739, 450, 111, 18, 3, .77)
  touch(draw, '7473a0', 10, 910, 477, -161, -16, -4, .76)
  bank(
    [
      [-55, 478],
      [31, 477],
      [125, 485],
      [243, 498],
      [326, 495],
      [474, 480],
      [688, 501],
      [770, 494],
      [876, 476],
      [984, 475],
      [1100, 492],
      [1250, 461],
    ],
    72,
    '537672',
    '9ca27f',
  )
  touch(draw, '406569', 19, -12, 490, 309, 23, 1)
  touch(draw, '335e66', 18, 689, 512, 243, -16, -11)
  touch(draw, '889467', 16, 1183, 488, -217, 12, -9)
  bank(
    [
      [-50, 513],
      [87, 513],
      [262, 534],
      [449, 519],
      [603, 499],
      [709, 512],
      [804, 508],
      [865, 497],
      [1020, 517],
      [1130, 510],
      [1250, 520],
    ],
    88,
    'c7b564',
    'e6cc77',
  )
  for (
    const [x, y, l, dy, w, c] of [
      [721, 534, 89, -17, 13, '8c9950'],
      [763, 537, 155, -23, 17, 'e2c067'],
      [855, 533, 155, -9, 15, 'ddcd78'],
      [1080, 526, 146, -3, 12, '738051'],
      [914, 542, 175, -9, 17, '808952'],
      [1064, 553, 184, -15, 22, 'a2a45e'],
      [859, 553, 282, 12, 20, '8c9155'],
      [954, 578, 300, -5, 29, '77804a'],
      [882, 560, 136, -4, 13, '9ca75f'],
      [1023, 572, 190, -5, 12, '9c9957'],
    ]
  ) touch(draw, c, w, x, y, l, dy, -3)
}

// Each line crosses the rise in a different direction. Keep the troughs together
// so that the sheaves on the ground and the ones in the bale can disagree.
const furrows = [
  // ordinates at the five stations below, colour of straw and of the return
  [[509, 534, 508, 561, 572], 'efbf58', 'ffdc70'],
  [[538, 563, 535, 583, 608], 'f8c54b', 'bc8d47'],
  [[577, 584, 568, 618, 623], 'f4c467', 'ffc14a'],
  [[597, 621, 588, 639, 610], 'e9aa48', 'ffdb64'],
  [[604, 634, 649, 647, 626], 'f8cc63', 'c99144'],
  [[637, 663, 677, 670, 645], 'cd8d3f', 'a97642'],
  [[679, 693, 702, 685, 653], 'efb356', 'ffda70'],
  [[700, 733, 730, 715, 700], 'e3a84e', 'ffc753'],
  [[742, 755, 790, 741, 703], 'd89950', 'a46640'],
  [[750, 783, 818, 776, 735], 'c38445', '8b5842'],
  [[786, 803, 827, 790, 777], 'e8a648', 'ffc863'],
  [[800, 833, 863, 822, 792], 'f0aa50', 'ce7536'],
  [[821, 859, 895, 858, 845], 'ce7739', '864934'],
  [[860, 883, 918, 889, 852], 'c78549', '744635'],
  [[895, 929, 950, 921, 898], 'd38a4b', 'eaa054'],
  [[919, 943, 962, 930, 939], 'c07540', 'ffbc53'],
]

function field(put) {
  const swath = brush(put, 'swaths', 1800)
  const straw = brush(put, 'cut-straw', 150)
  const stalk = brush(put, 'stubble', 175)
  const rail = [-52, 232, 544, 893, 1252]
  for (const [row, [levels, base, turn]] of furrows.entries()) {
    const edge = curve(levels.map((y, i) => [rail[i], y]), 40)
    // The step between swaths and the size of the cutter grow towards us.
    const w = 14 + row * 1.45
    swath(base, 4 * w, edge.map(([x, y]) => [x, y + 1.88 * w]), 1.35)
    swath(base, 2.1 * w, edge.map(([x, y]) => [x, y + 1.11 * w]).reverse(), 1.28)
    swath(turn, .88 * w, edge.map(([x, y]) => [x, y + .52 * w]), .84)
  }
  // Broken lengths left by the scythe. Work back on the shaded side,
  // and flick up a few of the stalks against the direction of the cut.
  const strokes = [
    // cross at this reach in brush widths, then travel along the field,
    // inclining the blade relative to the furrow
    [[3.1, .8, .19], [1.2, .51, .12], [.88, .65, -.15], [2.1, .98, -.06], [2.8, .65, .08]],
    [[1.6, .5, -.19], [1.1, .79, -.17], [2.7, .71, .04], [.9, .71, .14], [1, .41, -.43], [
      2.8,
      .8,
      -.26,
    ]],
    [[1.66, .91, -.27], [.93, .72, .26], [1.35, .8, .16], [2.75, .76, -.07], [1.61, .81, .04], [
      1.71,
      1.4,
      -.03,
    ], [.94, .62, .04]],
  ]
  const fleck = [
    'ffe699',
    'c56633',
    'a48a44',
    'ffc533',
    '98512e',
    'ffe182',
    'f89839',
    'ffcc76',
    'ab5f29',
    '968053',
    'da632c',
    'fff0ad',
    'b47234',
  ]
  for (const [row, [levels, base, turn]] of furrows.entries()) {
    const edge = curve(levels.map((y, i) => [rail[i], y]), 40)
    const w = 14 + row * 1.45
    for (const side of [-1, 1]) {
      const step = -side
      let k = row + (side === 1 ? 4 : 0)
      const cuts = side < 0 ? strokes[0] : levels[0] < levels[4] ? strokes[1] : strokes[2]
      let x = side < 0 ? -32 : 1232
      let left = side < 0 ? 0 : edge.length - 2
      while (x > -39 && x < 1239) {
        while (x < edge[left][0] || x > edge[left + 1][0]) left += step
        const [u, v] = edge[left], [U, V] = edge[left + 1]
        const slope = (V - v) / (U - u), bend = atan2(V - v, U - u)
        const [r, advance, tilt] = cuts[k % cuts.length], length = w * r
        const depth = side < 0 ? .35 : 1.12
        const y = v + (x - u) * slope + w * (depth + bend * 2.1 + tilt * r)
        const c = fleck[k % fleck.length]
        const body = x > 318 && x < 594 && y > 690 && y < 766 ? .15 : row < 3 ? .41 : .52
        const dy = (slope + tilt) * length * step
        touch(
          straw,
          mix(base, c, .56),
          w * (.23 + .31 * advance),
          x,
          y,
          length * step,
          dy,
          bend * w,
          body,
        )
        touch(
          straw,
          mix(turn, c, .54),
          w * .19,
          x,
          y + .27 * w,
          length * step * .72,
          dy * .49,
          -w * tilt,
          body,
        )
        x += step * advance * length
        k++
      }
    }
  }
  // Loose straws left at the heads of the furrows. Each note specifies the
  // bend of the straw. Write it twice to draw out the stroke, or leave a gap.
  const ears = {
    // reach, rise, curve, width, ink
    a: [1.6, -.24, -.06, .16, 'ffdd8a'],
    b: [.53, -.64, -.13, .23, 'd47a41'],
    c: [-1, -.27, .15, .2, 'edac50'],
    d: [.8, -.59, -.02, .15, '7a483a'],
    e: [.23, -.74, .13, .17, 'ffe091'],
    f: [-.79, -.71, -.12, .16, '9f6544'],
    g: [-1.3, .03, -.12, .46, 'a07a46'],
    h: [.69, -.4, .09, .23, 'ffe48b'],
    i: [-.13, -.78, -.07, .19, 'f29d4b'],
    j: [.26, -.48, .14, .21, 'aaa053'],
    k: [-1.36, -.05, .05, .18, 'f5c759'],
    l: [.83, -.41, .05, .16, 'd76b30'],
    m: [-.61, -.18, .05, .3, 'ffe092'],
    n: [-1.86, .2, -.04, .08, '965333'],
    p: [1.33, -.17, .05, .24, 'ffb147'],
    r: [1.8, -.05, .09, .45, 'ffd166'],
    s: [.45, -.77, .03, .1, 'fff0ad'],
    t: [.91, -.15, .06, .41, '985639'],
  }
  function glean(x, y, dx, dy, w, bow, notes) {
    for (let i = 0; i < notes.length;) {
      const a = i, note = notes[i++]
      while (i < notes.length && note === notes[i]) i++
      if (note === ' ') continue
      const t = a / notes.length
      const [u, v, b, r, c] = ears[note]
      const size = w * (i - a) * (.77 + t * (1 - t))
      const X = x + dx * t, Y = y + dy * t + bow * t * (1 - t) * 4
      const slope = (dy + bow * 4 * (1 - 2 * t)) / dx
      touch(stalk, c, w * r, X, Y, u * size, (v + u * slope) * size, b * size, w < 16 ? .33 : .56)
    }
  }
  glean(5, 525, 263, 23, 10, 4, ' ac mamid   mcj h  rkk ja mp   gclmhk')
  glean(91, 553, 226, -4, 9, 5, 'ge hhdik l l  tjmhka ag aa  e')
  glean(25, 580, 285, 17, 13, -4, ' phgb dcitkcs   am eflhhgt ad hm ')
  glean(170, 560, 207, 31, 17, 11, 'glb    kk tbphh al p')
  glean(688, 539, 183, 31, 10, 6, 'bp r tbbhep  jmif  hjr')
  glean(730, 568, 198, 20, 9, 6, 'gl cpr ce cphgtl e ls  pm')
  glean(726, 591, 98, 17, 12, 3, 'ctsr  mdklhb')
  glean(925, 645, 324, -21, 11, -2, 'gj glmd aiap  mkble apdaee pm   tnbkmk')
  glean(19, 596, 311, 43, 14, 7, 'scal  rha  cc  bgcp  kkjje iapsa  pe')
  glean(2, 646, 192, 4, 11, -6, 'an  drt hcip elgecnb')
  glean(88, 669, 225, -12, 14, -4, 'bck e lppt  fen  craa')
  glean(249, 620, 144, 28, 13, 7, 'sdl gkpbglma j l')
  glean(-2, 697, 332, 37, 20, -22, 'd cftndbp leal  nkn  niha p afkg  b')
  glean(221, 678, 141, 18, 24, -12, 'ckr  ttpgisi')
  glean(12, 730, 274, -14, 15, 6, 'kaa     cgal ed lh  bs  adfbcc')
  glean(725, 647, 342, 14, 16, 3, 'fhhh dnb ccjgfa  tmk ae a   jk cpm')
  glean(978, 683, 250, -36, 12, 5, 'hbt g  kjhihdmll chk  p')
  glean(1075, 716, 158, -26, 20, 3, 'cc ie sh d lp  r')
  glean(-26, 768, 339, 11, 24, -9, ' ahnb pp ec  dheblnmse  h cfa  s')
  glean(156, 762, 226, -15, 17, 8, 'sc    hare igmh aldsfpc h')
  glean(272, 752, 215, 36, 20, -5, 'a  fm jr ml gtcnl idl')
  glean(15, 787, 267, 39, 19, 13, 'ie ceahddl  hpna ke  dkknnb')
  glean(576, 759, 306, -15, 17, 8, 'ch dgle   slh llkjdh pp tcja ')
  glean(805, 745, 230, -21, 21, 8, 'sih mn   dl sgadhfn aa')
  glean(969, 719, 265, 14, 18, -6, '   c bbtn mmccsi  cp g ')
  glean(-10, 846, 241, -16, 26, 19, '  sefkj  tmlb eccc adl k')
  glean(9, 857, 295, 24, 24, -17, '  nfhetm g  is itb  hafek p ld')
  glean(224, 818, 279, 46, 20, 7, ' ea ae f hhd pnbmkls  ijcdhp')
  glean(327, 800, 213, 0, 20, 6, 'nlaag  l   nb kdih')
  glean(406, 783, 332, 14, 23, 16, ' ajrhe   ilhnd agd th  biep  alh')
  glean(634, 784, 395, -57, 22, -1, ' hfg ccmds cmn ttt kr   b ibgl hd  g')
  glean(847, 811, 279, -64, 24, -9, 'tmd sjb  lepfh   ahicag')
  glean(970, 753, 300, 17, 19, 5, 'h ga pphhah hm mf tk c  e da')
  glean(14, 902, 484, 25, 26, -33, 'pp   faacmej b  rg ednbklpb   hdds aj im lm')
  glean(360, 858, 280, 41, 26, 4, ' elb   ife enb nr slcp h')
  glean(529, 825, 298, 31, 19, -3, ' gh hinhp  g dbsj ack  ahe')
  glean(562, 892, 405, -49, 26, -8, 'hegbf cc gdneh b erk sib dl c ajpm')
  glean(733, 868, 273, -62, 21, 9, 'pak  h   lhcapfg amke')
  glean(894, 877, 361, -97, 32, -8, 'sje hmnd lfsgc  ftkmmpjg  imn')
  glean(529, 927, 401, -42, 25, -14, 't c t  agll in ahetkdjh p c nfah')
  glean(856, 911, 379, -34, 25, -17, 'hhnkdip  kelj hl ndcap htj  m')
}

// Knees and ends of branches. Some come from the same stool, others meet
// only at their tips. The heavy left trunk is as broad as the loose wisp.
const wood = [
  [12, [[951, 596], [942, 546, .86], [928, 506, .68], [899, 469, .49], [883, 431, .18]]],
  [7, [[939, 539], [931, 509], [928, 457, .67], [906, 394, .24]]],
  [9, [[947, 591], [948, 538], [963, 469, .58], [960, 442, .41], [946, 407, .24]]],
  [6, [[955, 513], [976, 461, .78], [991, 435, .45], [997, 393, .19]]],
  [5, [[934, 518], [910, 492], [856, 459, .42], [840, 448, .21]]],
  [4, [[900, 471], [871, 469], [846, 454, .38], [808, 448, .17]]],
  [4, [[931, 483], [935, 443, .41], [925, 390, .24]]],
  [3, [[924, 449], [911, 425, .69], [913, 387, .34], [921, 362, .04]]],
  [2.4, [[933, 441], [944, 423], [954, 394, .42], [947, 353, .21]]],
  [3, [[862, 467], [845, 447], [851, 411, .39]]],
  [2.6, [[873, 465], [844, 459], [832, 440, .81], [807, 436, .11]]],
  [8, [[994, 600], [1001, 553], [1005, 511, .79], [1027, 472, .53], [1041, 424, .29]]],
  [5, [[1002, 556], [1008, 525, .86], [1056, 482, .51], [1076, 454, .27]]],
  [5, [[1007, 508], [999, 477], [979, 445, .43], [982, 428, .28]]],
  [4, [[1016, 494], [1019, 439, .52], [1027, 407, .22]]],
  [2.5, [[997, 473], [985, 444], [997, 423, .44], [1024, 409, .23]]],
  [10, [[1076, 605], [1072, 563, .82], [1060, 539, .79], [1053, 490, .53], [1064, 457, .21]]],
  [6, [[1066, 551], [1044, 520, .72], [1022, 511, .45], [1000, 491, .28]]],
  [6, [[1064, 546], [1089, 499, .56], [1085, 469, .22]]],
  [2.2, [[1078, 520], [1106, 478], [1117, 445, .26]]],
  [7, [[1099, 604], [1106, 552], [1130, 510, .71], [1166, 488, .35], [1191, 461, .18]]],
  [4, [[1112, 540], [1115, 486, .73], [1133, 454, .29]]],
  [9, [[1133, 612], [1138, 570, .84], [1136, 544, .68], [1154, 491, .25]]],
  [5, [[1139, 566], [1162, 528, .54], [1170, 480, .26]]],
]
const orchard = [
  [5, [[62, 531], [57, 502], [35, 481, .34]]],
  [4, [[57, 508], [61, 484], [69, 471, .3]]],
  [5, [[110, 533], [100, 496], [111, 467, .23]]],
  [4, [[99, 498], [77, 488], [69, 478, .28]]],
  [6, [[146, 526], [144, 498], [151, 473, .65], [145, 445, .26]]],
  [4, [[144, 495], [123, 478], [113, 455, .21]]],
]

// Centres of the hanging sprays. The first pair is the root, the next
// the tip of the tallest shoot. Size and sunlight are separate decisions.
const boughs = [
  [908, 466, 859, 372, 28, .63],
  [961, 437, 986, 340, 44, .7],
  [994, 453, 1027, 378, 24, .54],
  [929, 427, 900, 347, 39, .88],
  [954, 396, 945, 311, 27, .9],
  [870, 463, 828, 405, 22, .72],
  [828, 454, 801, 424, 17, .48],
  [890, 455, 855, 482, 23, .29],
  [918, 480, 886, 411, 27, .23],
  [911, 435, 961, 390, 30, .5],
  [985, 428, 962, 467, 26, .19],
  [932, 389, 921, 367, 15, .95],
  [1010, 502, 994, 446, 20, .46],
  [1027, 493, 1042, 397, 27, .83],
  [1091, 478, 1102, 391, 31, .6],
  [1071, 503, 1051, 425, 28, .38],
  [1135, 490, 1149, 419, 22, .72],
  [1170, 516, 1219, 423, 36, .75],
  [1159, 537, 1196, 468, 26, .26],
  [1147, 508, 1127, 463, 30, .41],
  [1105, 522, 1076, 467, 25, .34],
  [1064, 492, 1074, 416, 22, .69],
  [1059, 467, 1080, 537, 20, .25],
  [1193, 511, 1180, 552, 23, .37],
  [1006, 471, 980, 494, 13, .29],
  [1090, 453, 1074, 408, 14, .53],
]
const copses = [
  [6, 507, -7, 463, 23, .5],
  [40, 503, 32, 465, 22, .56],
  [58, 493, 68, 453, 16, .68],
  [76, 502, 78, 466, 17, .4],
  [115, 491, 109, 451, 20, .73],
  [132, 469, 127, 432, 16, .86],
  [140, 482, 152, 438, 16, .5],
  [114, 494, 132, 454, 15, .46],
  [40, 502, 14, 474, 15, .49],
]

function grove(put, limbs, sprays, far) {
  const bark = brush(put, far ? 'orchard' : 'grove', 275)
  const leaf = brush(put, far ? 'orchard-leaves' : 'grove-leaves', 190)
  for (const [width, line] of limbs) {
    bark(far ? '594a44' : '42323a', width, curve(line), 1.66)
    const light = line.map(([x, y, f = 1], i) => [x - .27 * width * f, y, f * (i === 1 ? 1 : .43)])
    bark(far ? 'afa265' : 'ac7850', width * .39, curve(light), .86)
  }
  for (const [x, y, X, Y, w, strength] of sprays) {
    const sun = far ? .74 * strength : strength
    const h = hypot(X - x, Y - y), dx = (X - x) / h, dy = (Y - y) / h
    const base = mix('152f3e', '34685d', sun)
    const shade = mix('1c2938', '4f634d', sun * .49)
    const tips = mix('518f7e', 'ccd060', sun)
    touch(leaf, base, .97 * w, x, y, .64 * (X - x), .64 * (Y - y), dx * w * .39, 1.33)
    touch(leaf, shade, .74 * w, x, y, .59 * (X - x), .59 * (Y - y), -dx * w * .23, 1.28)
    // On the inner face the shoots climb, on the outside they fall away.
    // A branch can put out a second spray below the fork.
    const crown = dy > 0
      ? [[-.64, .32], [.16, .72], [.67, .33], [.93, .78], [-.42, .97]]
      : dx < -.3
      ? [[.87, .52], [-.94, .45], [-.24, .87], [.25, .75], [-.56, .32], [.57, 1.02]]
      : [[.26, .61], [.93, .54], [-.88, .43], [-.61, .86], [.49, .92], [-.07, 1]]
    for (const [spread, tall] of crown) {
      const run = w * spread
      const ax = x - dy * run * .25, ay = y + dx * run * .25
      const bx = x + dx * h * tall - dy * run, by = y + dy * h * tall + dx * run
      const a = atan2(by - ay, bx - ax)
      const lit = Math.min(.91, sun * (1 - .52 * spread))
      const width = Math.sqrt(w) * 1.45
      const tip = mix(base, tips, lit)
      const twig = [[ax, ay, .74], [
        (ax + bx) / 2 - dy * spread * width,
        (ay + by) / 2 + dx * spread * width,
        .91,
      ], [bx, by, .04]]
      leaf(mix(shade, tip, .16), width * .85, curve(twig), .87)
      // A backing of colour, with some little pinholes left right through.
      touch(
        leaf,
        mix(shade, tip, .31),
        width * 1.94,
        ax,
        ay,
        (bx - ax) * .74,
        (by - ay) * .74,
        -spread * width,
        .92,
      )
      const leaves = spread > 0
        ? [[.06, .53], [.23, -.43], [.51, .32], [.68, -.74], [.36, .98], [.72, .15], [.8, 1.6]]
        : [[.14, -1.07], [.35, .25], [.17, -.31], [.68, .87], [.5, -1.44], [.83, -.36], [.89, .13]]
      for (const [t, flank] of leaves) {
        const u = ax + (bx - ax) * t - sin(a) * spread * width * 4 * t * (1 - t)
        const v = ay + (by - ay) * t + cos(a) * spread * width * 4 * t * (1 - t)
        const angle = a + flank * (1.42 - t) + spread * .66 * t
        const len = width * (.98 + 1.13 * sin(t * Math.PI) + .73 * Math.abs(flank))
        const light = (t * .93 - .35 * flank - .25 * dy) * lit
        const c = flank < 0 ? mix(base, tips, light) : mix(shade, '92c6b0', light + .12)
        const horizontal = len * cos(angle), vertical = len * sin(angle)
        touch(leaf, c, width * (1.23 - .28 * t), u, v, horizontal, vertical, flank * 1.84, 1.1)
        if (light > .63) {
          touch(
            leaf,
            mix(c, 'ffe48a', light - .63),
            width * .47,
            u,
            v - 2,
            horizontal * .54,
            vertical * .92,
            flank * 1.1,
            .91,
          )
        }
      }
    }
  }
}

// A low step of plaster hides the feet of the trees on the right.
function wall(put) {
  const draw = brush(put, 'wall', 650)
  const edge = [[775, 575, .46], [835, 577, .69], [929, 585, .9], [1000, 589], [1092, 591, 1.2], [
    1222,
    591,
    1.39,
  ]]
  for (
    const [offset, width, c] of [
      [29, 42, '805736'],
      [21, 29, 'b38a63'],
      [12, 23, 'd2b699'],
      [6, 13, 'ffeac1'],
      [0, 6, 'fff6d6'],
    ]
  ) draw(c, width, curve(edge.map(([x, y, t = 1]) => [x, y + offset * t, t])), 1.42)
  for (
    const [x, y, l, d, c] of [
      [818, 587, 22, 8, 'ead4aa'],
      [917, 590, 90, 6, 'fff8d5'],
      [1052, 593, 74, 5, 'fffcec'],
      [1113, 613, 43, 11, 'ba987f'],
      [1154, 600, 63, 8, 'fae4b7'],
      [981, 610, 35, 7, 'a28670'],
    ]
  ) touch(draw, c, d, x, y, l, l * .046, -1)
}

function hedge(put, x, y, w, dy) {
  const draw = brush(put, 'hedge', 125)
  for (
    const [p, h, c] of [
      [0, .64, '624838'],
      [.34, 1.24, '655333'],
      [.64, .82, '79622e'],
      [.98, .7, '8d622e'],
      [.77, 1.17, 'a88d47'],
      [.54, .69, '50513a'],
      [.12, .78, '999243'],
    ]
  ) {
    const u = x + p * w, v = y + p * dy
    touch(draw, c, w * .17 * h, u, v, -w * .37, -h * w * .09, -.03 * w, 1.12)
    touch(
      draw,
      mix(c, 'ffd65f', .39),
      w * .093 * h,
      u - w * .11,
      v - w * .08,
      -w * .29,
      -h * w * .09,
      -.02 * w,
    )
  }
}

export function land(put, air = sky) {
  air(put, sky)
  hills(put)
  field(put)
  grove(put, orchard, copses, true)
  grove(put, wood, boughs, false)
  // Let the grass rise in front of the trunks, just behind the plaster.
  const grass = brush(put, 'grass', 145)
  for (
    const [x, y, dx, dy, w, c] of [
      [22, 519, 56, 3, 8, 'b4a354'],
      [58, 522, 39, 3, 6, 'a78043'],
      [45, 527, 94, 7, 9, 'ccaa4a'],
      [98, 527, 45, 2, 8, '848045'],
      [130, 524, 44, -1, 10, 'a5914d'],
      [146, 528, 48, 7, 11, 'ddb44b'],
      [904, 585, 76, 2, 11, '928441'],
      [944, 588, 52, -3, 9, '9b9748'],
      [970, 589, 58, 0, 8, '655534'],
      [1067, 590, 86, -4, 9, '897944'],
      [1111, 587, 71, 0, 15, '807342'],
      [1168, 587, 48, 4, 14, '7e643a'],
      [1068, 585, 40, -5, 7, '998a53'],
      [1087, 584, 22, -1, 8, 'a3915d'],
      [953, 582, 29, -2, 3, 'b4af5a'],
      [1016, 586, 47, 1, 5, 'b39b50'],
    ]
  ) touch(grass, c, w, x, y, dx, dy, -1)
  wall(put)
  for (
    const clump of [
      [-7, 584, 59, -8],
      [41, 568, 51, -6],
      [119, 558, 42, -4],
      [731, 544, 31, 1],
      [772, 565, 37, 5],
      [804, 603, 70, 14],
      [884, 623, 68, 3],
      [944, 630, 56, -8],
      [1017, 641, 89, -7],
      [1138, 646, 84, -23],
      [1189, 573, 49, -19],
    ]
  ) hedge(put, ...clump)
}
