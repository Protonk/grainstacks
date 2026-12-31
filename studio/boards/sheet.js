// deno run -W=work studio/boards/sheet.js work/sheet
// Two keys to the bare cloth. Neither print enters the painter.
import { current } from './current.js'
import { png } from './print.js'
import { write } from './save.js'

const w = 1200, h = 900, brush = 12, ink = [23, 46, 64]

function sheet(dir, prefix, dx, dy) {
  const { value, bearing } = current(w, h, dx, dy)
  const relief = new Uint8ClampedArray(w * h * 3), flow = new Uint8ClampedArray(w * h * 3)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (x + y * w) * 3
      const v = value(x, y), k = bearing(x, y, brush).strength
      relief[i] = 168 + 105 * v
      relief[i + 1] = 166 + 85 * v
      relief[i + 2] = 166 + 57 * v
      flow[i] = 225 - 30 * k
      flow[i + 1] = 218 - 35 * k
      flow[i + 2] = 191 - 45 * k
    }
  }

  // Move the staggered starts with the cloth. Follow each tangent for a
  // short dash, with the initial strength setting the darkness throughout.
  for (let j = Math.floor(-dy / 6) - 1; j * 6 + dy < h + 6; j++) {
    for (let i = Math.floor(-dx / 8) - 1; i * 8 + dx < w; i++) {
      let x = i * 8 + (j & 1) * 4 + dx, y = j * 6 + dy
      const k = bearing(x, y, brush).strength
      if (k < .08) continue
      for (let t = 0; t < 9; t++) {
        const u = Math.round(x), v = Math.round(y)
        if (u >= 0 && u < w && v >= 0 && v < h) {
          const p = (u + v * w) * 3
          for (let c = 0; c < 3; c++) flow[p + c] = k * ink[c] + (1 - k) * flow[p + c]
        }
        const { angle } = bearing(x, y, brush)
        x += Math.cos(angle) * .7
        y += Math.sin(angle) * .7
      }
    }
  }
  write(dir, prefix + 'relief.png', png(relief, w, h))
  write(dir, prefix + 'flow.png', png(flow, w, h))
}

if (import.meta.main) {
  const [dir = 'work/sheet'] = Deno.args
  sheet(dir, '', 0, 0)
  sheet(dir, 'shift-', 98, -44)
}
