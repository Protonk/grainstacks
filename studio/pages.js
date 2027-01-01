// Start with an explicit list. Only these rooms and this edition of the
// paintings go to Pages. Reject stale files if a local staging area is reused.
import { dirname } from 'node:path'
import { digest } from './boards/save.js'
import { names, receipt, sizes } from './gallery.js'

const rooms = [
  'index.html',
  'paintings/index.html',
  'studio/index.html',
  'studio/sources.html',
  'look.html',
  'look.js',
  'style.css',
  'apple-touch-icon.png',
  'favicon.png',
  'favicon.svg',
]
const plates = names.flatMap((name) =>
  Object.keys(sizes).map((tail) => 'plates/' + name + tail + '.png')
)
const entries = [...rooms, ...plates]
const target = 'work/pages'
const checks = new Map(
  Deno.readTextFileSync('studio/gallery.sha256').trim().split('\n').map((line) => {
    const [hash, path] = line.split('  site/')
    return [path, hash]
  }),
)
if (checks.size !== plates.length) throw Error('Incomplete gallery manifest')
for (const name of names) {
  const saved = receipt(name)
  for (const tail of ['', '-large', '-inside', '-cast']) {
    const file = name + tail + '.png'
    if (saved.files.find((f) => f.name === file)?.sha256 !== checks.get('plates/' + file)) {
      throw Error('Gallery differs from the reviewed print ' + file)
    }
  }
}

function inspect(prefix = '') {
  for (const item of Deno.readDirSync(target + '/' + prefix)) {
    const path = prefix + item.name
    if (item.isDirectory && entries.some((f) => f.startsWith(path + '/'))) inspect(path + '/')
    else if (!item.isFile || !entries.includes(path)) {
      throw Error('Unexpected file in ' + target + '/' + path)
    }
  }
}
Deno.mkdirSync(target, { recursive: true })
inspect()
for (const path of entries) {
  const bytes = Deno.readFileSync('site/' + path)
  if (plates.includes(path) && digest(bytes) !== checks.get(path)) {
    throw Error('Changed plate ' + path)
  }
  const output = target + '/' + path
  Deno.mkdirSync(dirname(output), { recursive: true })
  Deno.writeFileSync(output, bytes)
}
console.log('Staged ' + entries.length + ' files in ' + target)
