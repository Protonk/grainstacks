// Lay the same blues in shorter passages. The direction of a group can turn
// through the direction of the next. Keep the old pearl and pink at the horizon.
import { curve, mix } from './drawing.js'

// The wash is broad enough for two neighbouring dips to overlap. Each row
// gives the height of the sweep, its bend and the places to lift the brush.
const washes = [
  [-22, 13, [185, 400, 635, 864, 1081]],
  [5, -11, [85, 317, 573, 716, 998]],
  [32, 18, [226, 435, 605, 846, 1036]],
  [70, -9, [164, 298, 522, 730, 965, 1146]],
  [99, 11, [122, 375, 576, 818, 1054]],
  [125, 14, [180, 411, 694, 900, 1110]],
  [160, -11, [80, 315, 492, 680, 941, 1082]],
  [187, 10, [173, 403, 561, 772, 1030]],
  [211, -9, [248, 455, 666, 880, 1093]],
]

function ground(put, blue) {
  for (const [row, [y, bow, lifts]] of washes.entries()) {
    let x = -76
    for (const end of [...lifts, 1292]) {
      const d = end - x
      const c = blue(y + .64 * bow)
      const path = curve([
        [x, y, .4],
        [x + .25 * d, y + bow, 1.04],
        [x + .78 * d, y + .55 * bow, .97],
        [end + 40, y - .2 * bow, .29],
      ])
      put(row % 2 ? path.reverse() : path, c, 83, { group: 'broken-blue', load: 241, body: 1 })
      x = end - 56
    }
  }
}

// A letter names a colour, the amount to mix in, the width and how far
// to roll the brush. Two letters together prolong a stroke. A space lets
// the wash or an earlier group show through.
const touches = {
  d: ['494e96', .43, .93, -.41],
  b: ['416eb2', .41, .87, .38],
  v: ['5f68b2', .41, .72, .54],
  c: ['54b0d8', .32, .93, .24],
  e: ['72ccdc', .26, .69, -.26],
  i: ['98cde9', .27, .58, -.22],
  g: ['96cfdc', .41, .89, .48],
  l: ['adcbe2', .32, .78, -.64],
  m: ['aecfdc', .39, .87, .37],
  t: ['75cddf', .47, .68, .25],
  s: ['8eaddd', .41, 1.1, .47],
  p: ['dfd6e5', .24, .55, -.29],
  r: ['f7e1d7', .23, .56, -.56],
  w: ['d5ebdf', .28, .54, .47],
}

function breeze(put, blue) {
  // Start, end, rise at the middle, brush width, bend at the beginning
  // and end of the group. Change direction with a twist of the wrist.
  function sweep(x, y, X, Y, h, w, from, to, letters) {
    for (let i = 0; i < letters.length;) {
      const a = i, key = letters[i++]
      while (i < letters.length && letters[i] === key) i++
      if (key === ' ') continue
      const [ink, amount, width, turn] = touches[key]
      const t = (a + i) / 2 / letters.length
      const px = x + (X - x) * t, py = y + (Y - y) * t + 4 * h * t * (1 - t)
      const dx = (X - x) / letters.length * (i - a + .84)
      const slope = ((Y - y) + 4 * h * (1 - 2 * t)) / (X - x)
      const dy = dx * slope + w * .74 * (from * (1 - t) + to * t)
      const bow = w * turn * .45
      const c = mix(blue(py), ink, amount)
      const points = curve([
        [px - .57 * dx, py - .52 * dy, .51 + turn * .41],
        [px - .2 * dx, py - .23 * dy + bow * .77, .92],
        [px + .17 * dx, py + .26 * dy + bow * .57, 1],
        [px + .49 * dx, py + .49 * dy, .4 - turn * .24],
      ], 4)
      put(points, c, w * width * .78, { group: 'broken-air', load: 95, body: .4, pressure: .87 })
    }
  }
  // A cobalt shelf over the left tree. Lift the right end into the top edge.
  sweep(-55, 8, 454, -34, 32, 44, -.24, .07, 'dbbddd vbbvd')
  sweep(567, -25, -43, 49, 9, 39, .82, .12, 'ccbdv bbvddbddb')
  sweep(-36, 44, 398, 9, 25, 46, .49, -.62, 'dddvdb dbcv')
  sweep(16, 95, 463, 29, 24, 31, .15, -.48, 'cc bdd bvbd cc')
  sweep(264, 93, -33, 113, 8, 33, -.42, .61, 'bbdcc ccv')
  sweep(413, 96, 28, 150, 12, 33, -.31, .67, 'cbbv  bbccev')
  sweep(-41, 129, 220, 117, 23, 28, .53, -.37, 'cbbeecc e')
  // The opening above the roll. Let the two blues meet at a slant.
  sweep(328, 33, 852, -31, 18, 43, -.8, .54, 'cbbccbcveebb')
  sweep(924, 7, 358, 81, 24, 37, .42, -.33, 'bvbbcc b   ddb')
  sweep(230, 76, 666, 36, 32, 37, .87, -.73, 'vvdbcbcc cvc')
  sweep(466, 97, 863, 38, 18, 47, -.81, .16, 'bcciec cdb')
  sweep(148, 125, 539, 96, 16, 32, .55, -.62, 'vdbbv ddbcc')
  sweep(563, 78, 208, 135, 37, 28, .18, -.23, 'cccvb bvcc')
  // A long turn to the right above the high branches.
  sweep(1225, 21, 691, 26, -26, 43, .86, -.18, 'bbdbvvc bbdcc')
  sweep(832, 21, 1266, 58, -34, 42, -.44, .32, 'cbbcvvbbvbb')
  sweep(1224, 87, 875, 42, -30, 35, .48, -.66, 'iccvb bccv')
  sweep(737, 95, 1210, 62, -28, 42, -.29, .83, 'bvvvb bvcc b')
  sweep(781, 142, 1216, 122, -38, 41, -.46, .28, 'ccgciecc ecb')
  sweep(1108, 113, 632, 127, -21, 27, .39, .66, 'ice bblbcc ve')
  sweep(1214, 160, 994, 106, -15, 36, .27, -.22, 'gcceeib')
  // Carry less blue as the strokes begin to lie down.
  sweep(-21, 146, 423, 179, -13, 29, -.19, .64, 'eecc eevcsc ee')
  sweep(178, 198, -20, 163, 6, 34, .72, -.55, 'ie cc e')
  sweep(489, 136, 41, 184, 21, 38, .12, .79, 'gciiecgge eec')
  sweep(138, 221, 412, 165, -3, 29, .41, .19, 'stgegi tg')
  sweep(227, 198, 579, 136, 27, 38, .51, -.79, 'gee cc gegs')
  sweep(496, 166, 821, 98, 3, 38, -.58, .38, 'eccli ecci')
  sweep(946, 127, 593, 172, -26, 33, .64, -.8, 'gl  sgsicee')
  sweep(506, 189, 741, 138, -6, 24, .19, -.33, 'iet cgit')
  sweep(716, 175, 1209, 161, -8, 42, .56, -.77, 'ggee ecmg mmg')
  sweep(1162, 148, 871, 185, -6, 34, .43, .26, 'imgi iegeg')
  sweep(1045, 167, 1267, 198, -1, 27, .24, -.58, 'eggmmi')
  // Flecks of lilac, pearl and turquoise fall away towards the trees.
  sweep(-41, 211, 364, 213, 19, 35, .14, -.62, 'ss  ttge tg  ')
  sweep(255, 229, -22, 250, -9, 26, .59, -.41, 'ecct lesit')
  sweep(204, 242, 624, 180, 5, 35, .69, -.46, 'tgtmm eite i')
  sweep(349, 246, 652, 215, -16, 29, .67, -.16, 'mgtg ittt')
  sweep(571, 183, 1003, 213, -18, 38, .75, -.18, 'lccgi tgg tit')
  sweep(1098, 205, 629, 209, 12, 31, .48, -.63, 't mg l tteeg ti')
  sweep(641, 227, 919, 234, 9, 26, -.46, .11, 'stts gt i')
  sweep(734, 254, 1158, 233, -3, 33, .24, -.71, 'tig i mtwp i')
  sweep(1222, 238, 1024, 207, 7, 31, .45, -.72, 'wwt tl')
  sweep(994, 269, 1232, 254, -4, 29, -.19, .41, 'mi mg wtp')

  // With a narrower brush, lay lighter colours across the deeper pools of blue.
  sweep(3, -12, 305, 52, 22, 25, -.21, .32, 'ddd dvbdvd  v')
  sweep(257, 41, -32, 7, 4, 33, -.12, .27, 'vd dvdd v')
  sweep(408, 2, -15, 67, 20, 22, -.45, .11, 'bb vvi d  cccb bb')
  sweep(-41, 25, 224, 51, 26, 13, -.45, .94, 'cvi b  bdb ic')
  sweep(9, 87, 244, 95, -16, 12, .42, .43, 'vevc bbi  d')
  sweep(262, 88, -20, 141, -15, 19, -.22, .21, 'bc  bl  c cv')
  sweep(83, 176, 310, 107, -17, 16, -.71, -.13, '  gcci vve')
  sweep(628, 70, 253, 14, 53, 22, -.49, .33, 'b  cdblcvi cc iv')
  sweep(364, 79, 629, -5, 12, 16, -.78, -.16, 'ie ci bvb b ')
  sweep(248, 130, 482, 94, 36, 16, .38, -.21, 'be ecbvc  c')
  sweep(667, 28, 979, 53, -4, 19, -.31, .51, 'vcc  vccdv b')
  sweep(484, 141, 797, 99, -32, 18, -.73, -.07, 'ie c i  v cc c')
  sweep(707, 109, 988, 48, 12, 17, .22, -.42, 'll ebvve  ibb')
  sweep(778, 103, 1131, 119, -7, 25, -.26, .24, ' lcci giiecii')
  sweep(974, 0, 1235, 51, -27, 17, .32, .24, 'bcv  eb edv')
  sweep(1207, 102, 879, 61, -15, 24, -.36, .99, 'ccl  cibc  ebc')
  sweep(925, 116, 1167, 88, -21, 16, .52, .42, 'g iv cccee  ')
  sweep(1103, 180, 1228, 112, -13, 18, -.22, .39, 'it  ci ')
  sweep(247, 153, 455, 201, 9, 17, .44, -.61, 'lgec eiec el')
  sweep(614, 113, 409, 182, -7, 18, -.38, .21, 'mip igm eg')
  sweep(672, 188, 508, 248, -13, 13, -.36, .42, 'tim eegp ')
  sweep(705, 168, 1152, 165, 19, 19, -.56, .12, ' gtec  eeggm me')
  sweep(80, 231, 469, 198, -3, 16, -.21, -.12, 'pc ii e  mm e  ')
  sweep(195, 242, -22, 274, 0, 24, .07, .06, 'ssgg  gg')
  sweep(294, 254, 574, 237, -9, 24, .27, -.24, '  i mmsmg  g')
  sweep(124, 283, 445, 262, -11, 18, .18, .31, ' ie gci  mmp m')
  sweep(719, 272, 419, 263, -2, 21, .14, -.19, '  pi gemm ti  ')
  sweep(503, 268, 830, 250, -12, 26, .42, -.09, 'm teiice it g')
  sweep(957, 263, 736, 246, -11, 18, .44, -.11, '  t l lmpi ')
  sweep(897, 222, 1203, 253, -10, 20, -.12, .24, 'l tmmw  mm r')
  // Before the pink, ease the turn along the bottom of the blue.
  sweep(-28, 271, 145, 255, 7, 26, .45, .42, 'sigg et')
  sweep(241, 261, -42, 281, -2, 22, .14, -.26, 'g  wtwmpip')
  sweep(102, 270, 292, 294, 5, 15, .41, -.26, 'gi twg p  ')
  sweep(140, 293, 297, 290, -5, 17, -.06, .14, ' mie m')
  sweep(228, 254, 441, 273, 10, 24, .53, -.21, 't iwwlg')
  sweep(442, 269, 306, 293, -1, 16, -.23, .31, ' mgw g ')
  sweep(385, 277, 548, 286, -5, 23, .49, -.36, 'e m  itm')
  sweep(646, 248, 460, 291, 5, 17, -.12, .48, 'etgp  w r')
  sweep(515, 296, 766, 267, -5, 24, .34, -.25, ' wg ig mp')
  sweep(747, 285, 661, 285, 0, 13, -.36, .24, 'm wi')
  sweep(658, 256, 893, 261, 6, 21, .55, -.28, 'ig gg ww t')
  sweep(720, 257, 927, 291, -6, 17, -.51, -.25, ' gti  ti  ')
  sweep(875, 286, 712, 285, -1, 18, -.21, .14, ' w ppi  ')
  sweep(960, 258, 835, 273, -2, 15, -.15, .42, 'mi  gl')
  sweep(1020, 276, 1171, 257, 6, 18, .15, .08, ' wrr t ')
  sweep(1171, 267, 1052, 287, 5, 16, -.17, .09, 'tp mm')
  sweep(1105, 284, 1210, 267, 3, 18, -.14, .16, '  pr g')
  // The last two breaths of blue break into the pearl at different heights.
  sweep(11, 308, 286, 312, -6, 24, .33, -.63, 'g  imw pmp ')
  sweep(295, 306, 74, 321, 5, 17, .31, -.3, ' miwr t i')
  sweep(369, 275, 736, 319, 7, 30, .57, -.29, 'gwi tll mw  ir')
  sweep(679, 312, 484, 291, 3, 19, .23, .46, 'tpw i lmg')
}

export function broken(put, original) {
  const skyDips = [], glazes = []
  original((points, hex, width, opts) => {
    const pass = [points, hex, width, opts]
    if (opts.group === 'sky') skyDips.push(pass)
    else glazes.push(pass)
  })
  // The old colours advance every 22 units from y = −20. On the way
  // down, one lighter pass covered the darker one. Bring that colour up
  // another 19 units at the turn where the shorter strokes cross.
  const blue = (y) => {
    const rise = Math.max(0, 1 - Math.abs(y - 130) / 80)
    const row = Math.min(skyDips.length - 2, Math.max(0, (y + 43 + 19 * rise) / 22))
    const i = Math.floor(row)
    return mix(skyDips[i][1], skyDips[i + 1][1], row - i)
  }
  // Retain the wash from y = 222 and the last eight pairs of pale strokes.
  ground(put, blue)
  for (const pass of skyDips.slice(11)) put(...pass)
  breeze(put, blue)
  for (const pass of glazes.slice(24)) put(...pass)
}
