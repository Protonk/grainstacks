// Optional preparation. Only the readings go back to the studio.
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { digest } from './save.js'

const sources = {
  'freeboard/dimensions.js': '50af4c3b06f3a718f88f73c271625666ac7a7399940825db759022e21dd190ef',
  'freeboard/fluid.js': 'ac6a89477de1830ee06619d9e1e8975220c5db0cdda2f08adfd6d8ae976db4b1',
  'freeboard/reading.js': '713cb8724548d180693c9499173eb84eb22112b32446c9aa25876276136f95e7',
  'motion.js': '1e59c99b43b8c6041970c8fac02e80647ff706f77a382be4ac1b7cd87f1ebef3',
}

async function measure(root) {
  if (!root) throw Error('Pass a path to a-pulso')
  const site = pathToFileURL(resolve(root, 'site') + '/')
  for (const [path, expected] of Object.entries(sources)) {
    if (digest(await Deno.readFile(new URL(path, site))) !== expected) {
      throw Error('Check the a-pulso revision for ' + path)
    }
  }
  const { Pool, DX, DT } = await import(new URL('freeboard/fluid.js', site).href)
  const { REST, L, W } = await import(new URL('freeboard/dimensions.js', site).href)
  const pool = new Pool(), x = L / 2, y = W / 2
  const taps = [0, 18, 36], steps = 54
  while (pool.tick < steps) {
    if (taps.includes(pool.tick)) {
      pool.hand.feed(pool.time, x, y, true)
      pool.hand.feed(pool.time, x, y, 'tap')
    }
    pool.step()
    if (pool.hand.clipped || pool.escaped) throw Error('Clipped push or spill')
  }
  const angles = 64, stepMM = 25
  // Mean deviation from rest in micrometres. More samples than cells per metre.
  const riseUM = Array.from({ length: 97 }, (_, i) => {
    const r = i * stepMM / 1000
    let sum = 0
    for (let j = 0; j < angles; j++) {
      const a = j * 2 * Math.PI / angles
      sum += pool.height(x + r * Math.cos(a), y + r * Math.sin(a)) - REST
    }
    return Math.round(1e6 * sum / angles)
  })
  return {
    revision: '2239b991c8f7af1a910caec4abedae03af1c4b65',
    cellMetres: DX,
    tickSeconds: DT,
    restMetres: REST,
    x,
    y,
    taps,
    steps,
    angles,
    stepMM,
    riseUM,
  }
}
if (import.meta.main) console.log(JSON.stringify(await measure(Deno.args[0]), null, 2))
