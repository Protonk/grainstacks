import { hang, paint } from './painting.js'
import { orders } from './orders.js'
import { meadow } from './meadow.js'
import { bale } from './bales.js'

export function visit(name, scale, observe) {
  const hand = name === 'shift' ? 'broken' : name
  if (!Object.hasOwn(orders, hand)) throw Error('Unknown sitting')
  return paint(
    orders[hand],
    (put) => {
      meadow(put, hand)
      bale(put, hand)
    },
    scale,
    { move: name === 'shift' ? [98, -44] : [0, 0], compare: name === 'broken', observe },
  )
}

if (import.meta.main) {
  const [dir = 'work/trio', size = 'fine', ...names] = Deno.args
  const factor = { fine: 4, proof: 2, coarse: 1 }[size]
  if (!Number.isInteger(factor)) throw Error('Choose fine, proof or coarse')
  for (const name of names.length ? names : Object.keys(orders)) {
    hang(dir, name, visit(name, factor * .6), factor, true)
  }
}
