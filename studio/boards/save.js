import { createHash } from 'node:crypto'
import { print } from './brush.js'
import { png } from './print.js'

export const digest = (bytes) => createHash('sha256').update(bytes).digest('hex')
export function write(dir, name, bytes) {
  Deno.mkdirSync(dir, { recursive: true })
  Deno.writeFileSync(dir + '/' + name, bytes)
  return { name, bytes: bytes.byteLength, sha256: digest(bytes) }
}
export function save(dir, name, a) {
  const files = []
  for (const kind of ['oil', 'cast', 'strips', 'colour']) {
    const rgb = print(a, kind)
    files.push({ ...write(dir, name + '-' + kind + '.png', png(rgb, a.w, a.h)), rgb: digest(rgb) })
  }
  files.push(write(dir, name + '-z.f32', new Uint8Array(a.z.buffer)))
  return files
}
