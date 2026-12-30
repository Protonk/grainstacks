import { advance, example, read } from '../site/studio/score.js'
import { player } from '../site/studio/band.js'
async function visit(listen) {
  const run = read(example)
  const child = new Deno.Command('python3', {
    args: ['studio/guest.py'],
    stdin: 'piped',
    stdout: 'piped',
  }).spawn()
  const out = child.stdin.getWriter(),
    lines = child.stdout.pipeThrough(new TextDecoderStream()).getReader()
  const guest = player('guest', 20, 6, 2, [0], .68)
  guest.next = Infinity
  run.a.band.people = [guest]
  run.a.band.listen = false
  let heard = 0, attacks = []
  try {
    for (let t = -1; t < run.end; t++) {
      const before = run.a.stats.catches
      if (t >= 0) advance(run)
      if (t + 1 >= run.cut) continue
      await out.write(
        new TextEncoder().encode(
          JSON.stringify([t, listen && run.a.stats.catches > before]) + '\n',
        ),
      )
      let line = ''
      while (!line.endsWith('\n')) {
        const r = await lines.read()
        if (r.done) throw Error('Guest went home early')
        line += r.value
      }
      const [notes, reactions] = JSON.parse(line)
      heard += reactions.length
      for (const note of notes) {
        const start = Math.round(50 * note.start)
        if (start <= t) throw Error('Missed a commitment')
        guest.pending.push({ start, hz: note.frequency, decided: note.decided * 50 })
        attacks.push(start)
      }
    }
  } finally {
    await out.close()
    await child.status
  }
  console.log({ heard, attacks })
  return run.a.z
}
const a = await visit(true), b = await visit(false)
const delta = a.reduce((s, x, i) => s + Math.abs(x - b[i]), 0)
console.log('Total absolute change in height', delta)
if (!delta) throw Error('No return')
