// Only a repaint needs the easel. Check the fine oil against the accepted
// sitting before hanging the full oil and its plaster cast.
import { print } from './boards/brush.js'
import { png } from './boards/print.js'
import { digest, write } from './boards/save.js'
import { visit } from './boards/trio.js'

export const names = ['veil', 'broken', 'flat']
export const sizes = {
  '': [720, 540],
  '-large': [1440, 1080],
  '-inside': [480, 360],
  '-oil': [2880, 2160],
  '-cast': [720, 540],
  '-plaster': [2880, 2160],
}

export function receipt(name) {
  return JSON.parse(Deno.readTextFileSync('trio/prints/' + name + '.json'))
}

function hanging(name) {
  const accepted = receipt(name)
  const { a, account } = visit(name, accepted.scale)
  const oil = print(a)
  if (
    digest(oil) !== accepted.oil || account.height !== accepted.height ||
    account.cloth !== accepted.cloth
  ) {
    throw Error('Check the fine sitting for ' + name)
  }
  const files = []
  for (const suffix of Object.keys(sizes)) {
    const file = name + suffix + '.png'
    let bytes
    if (suffix === '-oil') bytes = png(oil, a.w, a.h)
    else if (suffix === '-plaster') bytes = png(print(a, 'cast'), a.w, a.h)
    else {
      bytes = Deno.readFileSync('trio/prints/' + file)
      if (digest(bytes) !== accepted.files.find((f) => f.name === file)?.sha256) throw Error(file)
    }
    const result = write('site/plates', file, bytes)
    files.push(result.sha256 + '  site/plates/' + file)
    console.log(file, result.bytes)
  }
  return files
}

if (import.meta.main) {
  const lines = names.flatMap(hanging)
  Deno.writeTextFileSync('studio/gallery.sha256', lines.join('\n') + '\n')
}
