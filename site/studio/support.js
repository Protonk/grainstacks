export function support(w, h, score = {}) {
  const a = () => new Float32Array(w * h)
  const z = a(), tooth = a(), r = a(), g = a(), b = a(), when = a()
  // Gesso over plain weave. Sets the contact threshold and actual support datum.
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = x + y * w
      const u = Math.cos(x * 1.58), v = Math.cos(y * 1.65)
      tooth[i] = .017 * (u + v + .68 * u * v)
      r[i] = 211
      g[i] = 169
      b[i] = 130
    }
  }
  when.fill(-1e5)
  return {
    w,
    h,
    z,
    r,
    g,
    b,
    tooth,
    when,
    time: 0,
    score,
    hand: null,
    trace: [],
  }
}
export function plate(a, white = false) {
  const rgb = new Uint8ClampedArray(a.w * a.h * 3)
  const h = (i) => a.z[i] + a.tooth[i]
  for (let i = 0; i < a.z.length; i++) {
    const x = i % a.w, y = (i - x) / a.w
    let u = x && x < a.w - 1 ? h(i + 1) - h(i - 1) : 0,
      v = y && y < a.h - 1 ? h(i + a.w) - h(i - a.w) : 0
    const strength = white ? 1.35 : .43
    u *= strength
    v *= strength
    const shade = (.56 * u + .4 * v + .68) / Math.sqrt(1 + u * u + v * v) - .68
    for (let k = 0; k < 3; k++) {
      rgb[3 * i + k] = white ? 201 + shade * 177 : [a.r, a.g, a.b][k][i] + shade * 77
    }
  }
  return rgb
}
