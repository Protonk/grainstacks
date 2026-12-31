// Sizes are in half millimetres. Each entry can be lent to another sitting.
export const hands = {
  veil: { scale: 1.25, scatter: 6, body: .23, speed: 17, cover: 5, load: .68, curve: .04 },
  broken: { scale: .42, scatter: 24, body: .64, speed: 10, cover: 3.6, load: .48, curve: .18 },
  flat: { scale: 1.72, scatter: 18, body: .97, speed: 15, cover: 3.7, load: .47, curve: .11 },
}
export const seats = [
  {
    title: 'Milk',
    sky: 'veil',
    field: 'veil',
    hay: 'veil',
    players: { pace: 21, ring: 1.65 },
    stop: 96400,
  },
  {
    title: 'The turn',
    sky: 'broken',
    field: 'broken',
    hay: 'broken',
    players: { pace: 12, ring: .8 },
    stop: 300700,
  },
  {
    title: 'The long way home',
    sky: 'flat',
    field: 'flat',
    hay: 'flat',
    players: { pace: 24, ring: 1.8 },
    stop: 81900,
  },
]
export const room = { tuning: 116, gain: 1.35, yield: .19, set: 105, skin: 4 }
