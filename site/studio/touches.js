import { advance, compare, example, pair, read, returning } from './score.js'
import { plate } from './oil.js'
import { frames, rate } from './band.js'

const dialog = document.createElement('dialog')
dialog.innerHTML = `
<style>
dialog{color:#263530;background:#faf8f2;border:0;width:min(96vw,1060px);max-width:96vw;padding:2vw;max-height:95svh}
dialog::backdrop{background:#202820b8}
dialog header{width:100%;padding:0 0 1rem}
dialog h2{margin:0}
dialog section{display:grid;grid-template-columns:3fr 2fr;gap:1.4rem}
dialog canvas{display:block;width:100%;height:auto;touch-action:none;cursor:crosshair}
dialog textarea{display:block;cursor:text;margin:.7rem 0;width:100%;height:17rem;background:white;color:#263530;font-size:13px}
dialog output{display:block;margin:.55rem 0}
dialog p{font-size:.9rem;margin:.5rem 0}
dialog nav{gap:.34rem;margin:.65rem 0}
dialog select{max-width:100%}
dialog pre{font-size:.7rem;max-height:11rem;overflow:auto}
dialog .go{background:#254c46;color:white}
dialog label{display:block}
@media(max-width:780px){dialog section{display:block}dialog{padding:1rem}}
</style>
<header class="bar"><h2>Across the tooth</h2><button id="close">Put away ×</button></header>
<section><div>
<canvas width="400" height="240" aria-label="Wet ground. Drag to add a stroke."></canvas>
<nav><button class="go" id="run">Play</button><button id="hold">Pause</button><button id="one">Step</button><button id="finish">Compute</button><button id="reset">Repeat</button><button id="cast">Plaster</button></nav>
<nav><button id="fork">Keep a fork</button><button id="restore">Return to fork</button><button id="compare">Compare</button></nav>
<output id="reading"></output>
<output id="report"></output>
<canvas id="control" style="display:none" width="400" height="240"></canvas>
<details id="delta" hidden><summary>Height difference · dark where the surfaces part</summary><canvas width="400" height="240"></canvas></details>
<details><summary>Decisions and arrivals</summary><pre></pre></details>
</div><div>
<nav>
<select aria-label="Conditions" id="mode">
<option>Excited · silent monitors</option><option>Excited · listen</option><option>Brush alone</option></select>
<select aria-label="Control" id="against"><option>Ignore the brush</option><option>Brush alone</option><option>Stop earlier</option><option>Half speed</option><option>Let it set</option><option>First wire only</option><option>Second wire only</option></select>
</nav>
<nav><label>Earlier by <input type="number" id="early" value="32" min="1" max="500" style="width:5em"> ticks</label></nav>
<textarea aria-label="Score" spellcheck="false"></textarea>
<nav><button id="apply">Load score</button><button id="fresh">Return</button><button id="pair">Two wires</button><button id="prepared">After silence</button></nav>
<p>A tick takes 20 ms. Change the gain, the time a stroke takes or the moment of the cut. Load the score to begin again. Choose listening before Play.</p>
<p>Drag on the cloth to improvise a stroke of lake red at the next lift. This replaces the remaining strokes and can continue after the cut. Keep a fork first to try a different crossing.</p>
<p>Compare runs this sitting from its start against the selected change. The second plate is the control. Switch to plaster to see both reliefs.</p>
</div></section>`
document.body.append(dialog)
const el = (s) => dialog.querySelector(s), button = (s, f) => el('#' + s).onclick = f
const editor = el('textarea'), mode = el('#mode'), report = el('#report'), control = el('#control')
function draw(canvas, a, cast) {
  const rgb = plate(a, cast), ctx = canvas.getContext('2d'), data = ctx.createImageData(a.w, a.h)
  for (let i = 0; i < a.z.length; i++) {
    data.data[4 * i] = rgb[i * 3]
    data.data[4 * i + 1] = rgb[i * 3 + 1]
    data.data[4 * i + 2] = rgb[i * 3 + 2]
    data.data[4 * i + 3] = 255
  }
  ctx.putImageData(data, 0, 0)
}
function prepare(text, alone) {
  if (alone) text = text.split('\n').filter((line) => !line.trim().startsWith('pluck')).join('\n')
  const run = read(text + (alone ? '\nroom gain 0\nplayers voices 0' : ''))
  return run
}
button('pair', () => {
  editor.value = pair
  el('#against').selectedIndex = 5
  load()
})
button('prepared', () => {
  editor.value = returning
  el('#against').selectedIndex = 4
  load()
})
let current = null
function open(source = read(example)) {
  const base = structuredClone(source)
  current?.close()
  let run = structuredClone(base),
    saved,
    cast = false,
    other = null,
    ctx = null,
    timer = null,
    next = 0,
    tail = null
  function pause() {
    clearInterval(timer)
    timer = null
    if (ctx) {
      ctx.close()
      ctx = null
    }
    if (tail) {
      tail.close()
      tail = null
    }
  }
  function paint() {
    draw(el('canvas'), run.a, cast)
    control.style.display = other ? 'block' : 'none'
    el('#delta').hidden = !other
    if (other) {
      draw(control, other, cast)
      const pen = el('#delta canvas').getContext('2d'), d = pen.createImageData(400, 240)
      for (let i = 0; i < run.a.z.length; i++) {
        const v = 246 / (1 + 300 * Math.abs(other.z[i] - run.a.z[i]))
        d.data.set([v, v, v, 255], i * 4)
      }
      pen.putImageData(d, 0, 0)
    }
    const { time, stats } = run.a
    el('#reading').textContent = 'Tick ' + time + ' / ' + run.end + '   ·   ' + stats.catches +
      ' catches   ·   ' + stats.notes + ' attacks   ·   ' + stats.answers + ' replies · ' +
      run.a.stats.moved.toFixed(3) + ' moved'
    el('pre').textContent = run.a.trace.slice(-150).map((o) => JSON.stringify(o)).join('\n')
    el('#restore').disabled = !saved
  }
  function replace(r) {
    pause()
    run = structuredClone(r)
    other = null
    report.textContent = ''
    paint()
  }
  function step(n = 1) {
    if (current !== handle) return
    for (let j = 0; j < n && run.a.time < run.end; j++) advance(run)
    paint()
  }
  function play() {
    if (timer || current !== handle) return
    if (run.a.time >= run.end) replace({ ...base, paths: run.paths, end: run.end })
    if (tail) {
      tail.close()
      tail = null
    }
    if (mode.selectedIndex === 1) {
      ctx = new AudioContext()
      ctx.resume()
      next = ctx.currentTime + .06
    }
    function chunk() {
      if (run.a.time >= run.end) {
        clearInterval(timer)
        timer = null
        const old = ctx
        ctx = null
        if (old) {
          tail = old
          setTimeout(() => {
            if (tail === old) {
              old.close()
              tail = null
            }
          }, 250)
        }
        return
      }
      if (ctx && next > ctx.currentTime + .16) return
      const ticks = Math.min(4, run.end - run.a.time)
      const samples = new Float32Array(ticks * frames)
      for (let i = 0; i < ticks; i++) advance(run, samples.subarray(i * frames, (i + 1) * frames))
      if (ctx) {
        const buf = ctx.createBuffer(1, samples.length * 8, rate * 8),
          channel = buf.getChannelData(0)
        for (let i = 0; i < channel.length; i++) {
          const j = i >> 3
          channel[i] = .48 *
            (samples[j] + ((samples[j + 1] ?? samples[j]) - samples[j]) * (i % 8) / 8)
        }
        const voice = ctx.createBufferSource()
        voice.buffer = buf
        voice.connect(ctx.destination)
        next = Math.max(ctx.currentTime + .01, next)
        voice.start(next)
        next += buf.duration
      }
      paint()
    }
    timer = setInterval(chunk, ctx ? 40 : 80)
    chunk()
  }
  const handle = {
    get run() {
      return run
    },
    step,
    play,
    pause,
    fork: () => structuredClone(run),
    cast: () => plate(run.a, true),
    repeat() {
      if (current === handle) replace({ ...base, paths: run.paths, end: run.end })
    },
    close() {
      if (current !== handle) return
      pause()
      current = null
      dialog.close()
    },
  }
  current = handle
  button('run', play)
  button('hold', pause)
  button('one', () => {
    pause()
    step()
  })
  button('finish', () => {
    pause()
    step(run.end)
  })
  button('reset', handle.repeat)
  button('cast', () => {
    cast = !cast
    el('#cast').textContent = cast ? 'Colour' : 'Plaster'
    paint()
  })
  el('#cast').textContent = 'Plaster'
  button('fork', () => {
    saved = handle.fork()
    paint()
    report.textContent = 'Kept tick ' + saved.a.time
  })
  button('restore', () => replace(saved))
  button('compare', () => {
    pause()
    try {
      const r = structuredClone(base), change = el('#against').selectedIndex
      r.paths = structuredClone(run.paths)
      r.cut = run.cut
      r.end = run.end
      if (change === 5 || change === 6) {
        r.a.band.people = r.a.band.people.slice(change - 5, change - 4)
      }
      if (change === 0) r.a.band.listen = false
      if (change === 1) {
        r.a.band.people = []
        r.a.band.gain = 0
      }
      if (change === 2) {
        r.cut = Math.max(r.a.time, r.cut - Math.max(1, Math.round(+el('#early').value)))
      }
      if (change === 3) {
        for (let p of r.paths) {
          p.start *= 2
          p.ticks *= 2
        }
      }
      if (change === 4) r.a.score.set = 1
      r.end = Math.max(
        r.end,
        ...r.paths.filter((p) => p.start < r.cut).map((p) => p.start + p.ticks + 110),
      )
      const left = structuredClone(base)
      left.paths = structuredClone(run.paths)
      left.end = run.end
      left.cut = run.cut
      const result = compare(left, r)
      run = left
      run.a = result.left
      other = result.right
      report.textContent = result.first
        ? 'First unequal elevation after ' + result.first + ' ticks at (' + result.at.join(', ') +
          '). Total absolute difference ' + result.diff.toFixed(4) + '.'
        : 'The elevations agree.'
      paint()
    } catch (e) {
      report.textContent = e.message
    }
  })
  let from
  const point = (e) => {
    let b = el('canvas').getBoundingClientRect()
    return [400 * (e.clientX - b.left) / b.width, 240 * (e.clientY - b.top) / b.height]
  }
  el('canvas').onpointerdown = (e) => {
    from = point(e)
    el('canvas').setPointerCapture(e.pointerId)
  }
  el('canvas').onpointerup = (e) => {
    if (!from) return
    const [x, y] = from, [X, Y] = point(e)
    from = null
    let start = run.a.time
    if (run.a.hand) start = run.a.hand.start + run.a.hand.ticks
    const ticks = Math.ceil(Math.hypot(X - x, Y - y) / 7) + 1
    run.paths = run.paths.filter((p) => p.start < start)
    run.paths.push({
      x,
      y,
      X,
      Y,
      ticks,
      width: 24,
      load: .4,
      pressure: 1,
      color: [186, 70, 44],
      manual: true,
      seed: start + 5,
      start,
    })
    run.end = Math.max(run.end, start + ticks + 110)
    other = null
    paint()
    report.textContent = 'Red at tick ' + start + '. Play or compute.'
  }
  report.textContent = ''
  if (!dialog.open) dialog.showModal()
  paint()
  return handle
}
function load() {
  try {
    open(prepare(editor.value, mode.selectedIndex === 2))
  } catch (e) {
    report.textContent = 'Check the score. ' + e.message
  }
}
mode.onchange = load
button('apply', load)
button('fresh', () => {
  editor.value = example
  el('#against').selectedIndex = 0
  load()
})
button('close', () => current?.close())
dialog.oncancel = (e) => {
  e.preventDefault()
  current?.close()
}
editor.value = example
globalThis.grainstacks = {
  touches: {
    get current() {
      return current
    },
    open,
    read,
    compare,
    advance,
    close: () => current?.close(),
  },
}
load()
