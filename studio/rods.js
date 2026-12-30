// Synthetic coupon, 100 microns per cell along all three axes. Section through
// the centre of a lifted lip and a closed pocket. The plate descends from z=29.
const W = 100, D = W * W, N = D * 30
const index = (x, y, z) => x + W * y + D * z
export function rods() {
  const solid = new Uint8Array(N), fill = new Uint8Array(N), air = new Uint8Array(N)
  const stack = []
  for (let x = 0; x < W; x++) {
    for (let y = 0; y < W; y++) {
      const crown = 6 + Math.floor(17 * Math.exp(-(((x - 46) / 33) ** 2 + ((y - 52) / 34) ** 2)))
      let hit = false
      for (let z = 29; z >= 0; z--) {
        const i = index(x, y, z)
        const bubble = (x - 36) ** 2 + (y - 50) ** 2 + (z - 10) ** 2 < 30
        const lip = x > 57 && Math.abs(y - 50) < 16 && z >= 4 && z < 10
        if (z < crown && !bubble && !lip) {
          solid[i] = 1
          hit = true
        }
        if (hit) fill[i] = 1
        if (z === 29 || x === 0 || x === 99 || y === 0 || y === 99) stack.push(i)
      }
    }
  }
  while (stack.length) {
    const i = stack.pop()
    if (i < 0 || i >= N || solid[i] || air[i]) continue
    air[i] = 1
    if (i % W) stack.push(i - 1)
    if (i % W !== 99) stack.push(i + 1)
    if (i % D >= W) stack.push(i - W)
    if (i % D < D - W) stack.push(i + W)
    stack.push(i + D, i - D)
  }
  let open = 0, closed = 0
  for (let i = 0; i < N; i++) {
    if (fill[i] && !solid[i]) {
      if (air[i]) open++
      else closed++
    }
  }
  // Rods of identical stiffness per cell in series. A missing cell breaks the chain.
  function columns(a) {
    let k = 0
    for (let i = 0; i < D; i++) {
      let z = 29
      while (z >= 0 && !a[i + z * D]) z--
      let h = z + 1
      while (z >= 0 && a[i + z * D]) z--
      if (h && z < 0) k += 1 / h
    }
    return k
  }
  return { solid, fill, air, open, closed, trueK: columns(solid), filledK: columns(fill) }
}
if (import.meta.main) {
  const { solid, fill, air, ...counts } = rods()
  let svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 32" shape-rendering="crispEdges"><path fill="#d7e4e5" d="M0 0h100v32H0z"/>'
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < 30; z++) {
      const i = index(x, 50, z)
      if (fill[i]) {
        svg += '<rect x="' + x + '" y="' + (29 - z) + '" width="1" height="1" fill="' +
          (solid[i] ? '#fffdf5' : air[i] ? '#b97242' : '#4a6783') + '"/>'
      }
    }
  }
  Deno.writeTextFileSync(
    'site/studio/section.svg',
    svg + '<path fill="#635845" d="M0 30h100v2H0z"/></svg>',
  )
  console.log(counts)
}
