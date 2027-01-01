import { land } from './land.js'
import { broken } from './air.js'
import { mix } from './drawing.js'

// Same furrows, same knots of the trees. Give each painter a different
// size of tool. Commit the dark wood before laying any of the leaves.
export function meadow(put, hand) {
  const thin = hand === 'veil', wide = hand === 'flat'
  land((path, c, w, o) => {
    const g = o.group, y = path[Math.floor(path.length / 2)][1]
    const lay = (colour, size, amount, charge = 1) =>
      put(path, colour, w * size, { ...o, body: (o.body ?? 1) * amount, load: o.load * charge })
    if (g === 'sky' || g === 'broken-blue' || g === 'broken-air' || g === 'high-air') {
      const touch = g === 'broken-air' || g === 'high-air'
      if (thin) {
        const sky = mix('5589b9', 'f9f2d1', Math.max(0, y) / 480)
        lay(mix(c, sky, touch ? .34 : .45), touch ? 1.33 : 1, touch ? .38 : .73, .86)
      } else if (wide) {
        if (touch && w < 14) return
        const blue = mix('18449d', '95cae3', y / 306)
        lay(mix(c, blue, Math.max(0, .41 - y / 960)), touch ? 1.78 : 1, touch ? 1.6 : .91)
      } else {
        lay(mix(c, 'd4d4e9', .21), touch ? .84 : 1, touch ? 1.13 : .86)
      }
    } else if (g.endsWith('-leaves')) {
      if (wide && w < 6.4) return
      if (thin && w < 5.9) return
      const tint = thin ? '98ab7c' : wide ? '294537' : '708449'
      lay(mix(c, tint, thin ? .18 : .05), thin ? 1.23 : wide ? 1.76 : .86, thin ? .57 : .98)
    } else if (g === 'cut-straw' || g === 'stubble') {
      if (wide && w < (g === 'stubble' ? 6.1 : 9.25)) return
      if (thin && w < (g === 'stubble' ? 5.2 : 6.7)) return
      const pale = thin ? 'f7cf76' : wide ? 'ffda52' : 'ffdf9c'
      lay(
        mix(c, pale, thin ? .34 : wide ? .23 : .11),
        thin ? 1.59 : wide ? 1.84 : .82,
        thin ? .59 : wide ? .97 : .94,
      )
    } else if (g === 'swaths') {
      const yellow = thin ? 'eac378' : wide ? 'ffd947' : 'ffe698'
      lay(mix(c, yellow, thin ? .38 : .28), 1, thin ? .68 : 1)
    } else if (g === 'hills') {
      lay(mix(c, thin ? 'a0b5ac' : '7882b7', thin ? .26 : wide ? .04 : .12), 1, thin ? .8 : 1)
    } else if (g === 'wall') {
      lay(mix(c, 'fff2cf', wide ? .31 : .1), wide ? 1.16 : 1, 1)
    } else {
      lay(c, wide ? 1.12 : 1, thin ? .74 : 1)
    }
  }, broken)
  // A broad return to the low spray. Leave the notch beneath it open.
  if (wide) {
    const twig = { group: 'grove return', load: 45, body: .78 }
    put([[815, 441, .18], [831, 443, .73], [851, 435, 1], [863, 439, .51]], '305046', 17, twig)
    put([[836, 447, .42], [849, 438, .93], [851, 423, .06]], '70884a', 15, twig)
    put([[812, 433, .7], [823, 427, .8], [825, 416, .32]], '6c8753', 13, twig)
  }
}
