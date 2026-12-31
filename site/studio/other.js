import { advance, compare, example, hues, join, line } from './join.js'
import { plate } from './wet.js'
import { frames, rate } from './wall.js'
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
<header class="bar"><h2>The join · The Other Side</h2><button id="close">Put away ×</button></header>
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
<label>My part <select id="role">
<option>Observer</option><option>Painter</option><option>Strings</option><option>Both</option></select></label>
<select aria-label="Conditions" id="mode">
<option>Excited · silent monitors</option><option>Excited · listen</option><option>Brush alone</option></select>
<select aria-label="Control" id="against"><option>Fixed attacks</option><option>Brush alone</option><option>Stop earlier</option><option>Dump assistance</option><option>Open circuit</option><option>Fixed hand</option><option>Remove flow</option><option>Slow coast only</option><option>Strings alone</option></select></nav>
<nav><label>Earlier by <input type="number" id="early" value="10" min="1" max="1500" style="width:5em"> ticks</label></nav>
<div id="hand"><nav><label>Load <select id="hue"><option>butter</option><option>chalk</option><option>lake</option><option>blue</option></select></label>
<label>Width <input id="width" type="range" min="5" max="45" value="21"></label></nav>
<p>Drag across the ridge before or during play. Crossings queue at the next lift. Keep some separation and enough work for a last touch.</p></div>
<div id="strings"><nav><button id="low">I</button><button id="high">II</button>
<label>Effort <input id="effort" type="range" min="1" max="90" value="48"></label></nav>
<p>Pluck at the indicated tick. Each string takes time to speak. Aim for 100% of the target at each ear. Try another dynamic from a fork.</p></div>
<p>Play in real time or compute the whole sitting. Change parts to take over the brush or the strings. During Play, Listen sends the two ears to the left and right channels.</p>
<p>Each tick is 20 ms. Compare repeats from the opening with your gestures and one change. The lower plate is the control.</p>
<details><summary>Score and allowances</summary>
<textarea aria-label="Score" spellcheck="false"></textarea>
<nav><button id="apply">Load score</button><button id="fresh">Original</button></nav>
<p>Draw takes the tick, start and end coordinates, width and colour. The cloth measures 400 by 240. Stop refuses new commitments.</p></details>
<p><a href="?touches=first">Visit the first bench</a></p>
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
const role = el('#role')
const interventions = [
  { listen: false },
  { voices: 0, drive: false },
  {},
  { load: 'dump' },
  { load: 'open' },
  { adapt: false },
  { mobile: false },
  { slow: true },
  { painter: false },
]
let current = null
function opening(run, base) {
  // Include the human decisions in the repeat, never the resulting state.
  return structuredClone({ ...base, paths: run.paths, keys: run.keys })
}
function cue(p) {
  let n = p.n, at = p.next
  while (!p.part[n % p.part.length]) {
    n++
    at += p.period
  }
  return { t: Math.round(at), hz: p.part[n % p.part.length] }
}
function receipt(run) {
  const { a } = run, L = a.wall.ledger
  const q = run.atCut
  let text = 'Tick ' + a.time + ' / ' + run.cut + ' + 175  ·  ' + a.stats.strokes +
    ' strokes  ·  ' + a.stats.notes + ' attacks'
  text += '\nHand ' + a.purse.work.toFixed(4) + ' left  ·  ' + L.captured.toFixed(4) +
    ' caught  ·  ' + L.help.toFixed(4) + ' used'
  if (!q && a.score.manualStrings) {
    for (const p of a.players) {
      text += '\n' + (p.i ? 'II' : 'I') + ' · last reading ' +
        (p.heard === null ? '—' : Math.round(100 * p.heard / p.target) + '% of target')
    }
  }
  if (q) {
    text += '\nAt cut · ' + q.unjoined + ' of 100 still apart  ·  separation ' +
      q.separation.toFixed(1) + '  ·  ' + (q.canReturn ? 'one touch left' : 'short of a touch')
    for (const [i, v] of q.strings.entries()) {
      text += '\n' + ['I', 'II'][i] + ' · ' + v.delivery.toFixed(2) + ' / ' + v.due +
        ' delivered · ' + v.effort.toFixed(3) + ' left'
    }
  }
  return text
}
function open(source = join()) {
  current?.close()
  const base = structuredClone(source)
  let run = structuredClone(base),
    saved,
    cast = false,
    other = null,
    ctx = null,
    timer = null,
    next = 0,
    tail = null
  editor.value = run.text
  role.selectedIndex = Number(!!run.a.score.manualHand) + 2 * Number(!!run.a.score.manualStrings)
  if (run.a.score.drive === false) mode.selectedIndex = 2
  else if (mode.selectedIndex === 2) mode.selectedIndex = 0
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
      draw(control, other.a, cast)
      const pen = el('#delta canvas').getContext('2d'), d = pen.createImageData(400, 240)
      for (let i = 0; i < run.a.z.length; i++) {
        const v = 246 / (1 + 300 * Math.abs(other.a.z[i] - run.a.z[i]))
        d.data.set([v, v, v, 255], i * 4)
      }
      pen.putImageData(d, 0, 0)
    }
    el('#reading').textContent = receipt(run)
    if (el('pre').parentElement.open) showLog()
    el('#restore').disabled = !saved
    el('#hand').hidden = !run.a.score.manualHand
    el('#strings').hidden = !run.a.score.manualStrings || !run.a.players.length
    el('#cast').textContent = cast ? 'Colour' : 'Plaster'
    for (const p of run.a.players) {
      const b = el(p.i ? '#high' : '#low'), c = cue(p)
      b.disabled = run.a.time >= run.cut
      b.textContent = (p.i ? 'II' : 'I') + ' · ' + c.hz + ' Hz at ' + c.t + ' · ' +
        p.effort.toFixed(2) + ' left'
    }
  }
  function showLog() {
    el('pre').textContent = run.a.trace.slice(-180).map((o) => JSON.stringify(o)).join('\n')
  }
  el('pre').parentElement.ontoggle = showLog
  function replace(r) {
    pause()
    run = structuredClone(r)
    other = null
    report.textContent = ''
    paint()
  }
  function step(n = 1) {
    if (current !== handle) return
    for (let i = 0; i < n && run.a.time < run.end; i++) advance(run)
    paint()
  }
  function play() {
    if (timer || current !== handle) return
    if (run.a.time >= run.end) handle.repeat()
    pause()
    if (mode.selectedIndex === 1) {
      ctx = new AudioContext()
      ctx.resume()
      next = ctx.currentTime + .06
    }
    function chunk() {
      if (run.a.time >= run.end) {
        clearInterval(timer)
        timer = null
        if (ctx) {
          const old = ctx
          tail = old
          ctx = null
          setTimeout(() => {
            if (tail === old) {
              old.close()
              tail = null
            }
          }, 350)
        }
        return
      }
      if (ctx && next > ctx.currentTime + .16) return
      const count = Math.min(3, run.end - run.a.time)
      const ears = ctx ? [new Float32Array(count * frames), new Float32Array(count * frames)] : null
      for (let j = 0; j < count; j++) {
        advance(
          run,
          ears?.map((e) => e.subarray(j * frames, (j + 1) * frames)),
        )
      }
      if (ctx) {
        const buf = ctx.createBuffer(2, count * frames * 8, rate * 8)
        for (const [i, samples] of ears.entries()) {
          const channel = buf.getChannelData(i)
          for (let k = 0; k < channel.length; k++) {
            const j = k >> 3
            channel[k] = .48 *
              (samples[j] + ((samples[j + 1] ?? samples[j]) - samples[j]) * (k % 8) / 8)
          }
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
    timer = setInterval(chunk, ctx ? 30 : 60)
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
      if (current === handle) replace(opening(run, base))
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
  button('reset', handle.repeat)
  button('one', () => {
    pause()
    step()
  })
  button('finish', () => {
    pause()
    step(run.end)
  })
  button('cast', () => {
    cast = !cast
    paint()
  })
  button('fork', () => {
    saved = handle.fork()
    paint()
    report.textContent = 'Kept tick ' + saved.a.time
  })
  button('restore', () => replace(saved))
  button('compare', () => {
    pause()
    try {
      const choice = el('#against').selectedIndex
      const earlier = choice === 2 ? Math.floor(+el('#early').value) : 0
      if (choice === 2 && !(earlier > 0)) throw Error('Choose a positive number of ticks.')
      const r = compare(opening(run, base), interventions[choice], earlier)
      run = r.left
      other = r.right
      report.textContent = (r.first
        ? 'First unequal elevation after ' + r.first + ' ticks at (' + r.at.join(', ') +
          '). Total difference ' + r.diff.toFixed(4) + '.'
        : 'Elevations agree.') + '\nControl · ' + receipt(other)
      paint()
    } catch (e) {
      report.textContent = e.message
    }
  })
  function pluck(i) {
    const t = run.a.time, p = run.a.players[i]
    if (!p || t >= run.cut || run.keys.some((k) => k.i === i && k.t === t)) return
    const work = Number(el('#effort').value) / 100
    if (work > p.effort) {
      report.textContent = 'Short of effort. Try a lighter touch.'
      return
    }
    const hz = cue(p).hz
    run.keys.push({ t, i, hz, work })
    report.textContent = hz + ' Hz queued for tick ' + (t + p.lead)
  }
  button('low', () => pluck(0))
  button('high', () => pluck(1))
  let start
  const canvas = el('canvas')
  const point = (e) => {
    const b = canvas.getBoundingClientRect()
    return [400 * (e.clientX - b.left) / b.width, 240 * (e.clientY - b.top) / b.height].map((
      v,
      i,
    ) => Math.max(0, Math.min(i ? 240 : 400, v)))
  }
  canvas.onpointerdown = (e) => {
    if (!run.a.score.manualHand) {
      report.textContent = 'Choose Painter or Both to use the brush.'
      return
    }
    start = point(e)
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointercancel = () => start = null
  canvas.onpointerup = (e) => {
    if (!start) return
    const t = run.a.time, [x, y] = start, [X, Y] = point(e)
    start = null
    if (t >= run.cut) {
      report.textContent = 'The conductor has stopped. Repeat to begin again.'
      return
    }
    run.paths.push(line(t, x, y, X, Y, +el('#width').value, hues[el('#hue').value], true))
    report.textContent = 'Queued ' + el('#hue').value + ' at tick ' + t + '.'
  }
  report.textContent = ''
  dialog.showModal()
  paint()
  return handle
}
function load() {
  try {
    const r = join(editor.value, {
      manualHand: !!(role.selectedIndex & 1),
      manualStrings: !!(role.selectedIndex & 2),
      ...mode.selectedIndex === 2 ? { voices: 0, drive: false } : {},
    })
    if (r.a.score.manualHand) r.paths = []
    open(r)
  } catch (e) {
    report.textContent = 'Check the score. ' + e.message
  }
}
mode.onchange = () => {
  if ((mode.selectedIndex === 2) !== (current?.run.a.score.drive === false)) load()
  else current?.pause()
}
role.onchange = load
button('apply', load)
button('fresh', () => {
  editor.value = example
  mode.selectedIndex = role.selectedIndex = 0
  load()
})
button('close', () => current?.close())
dialog.oncancel = (e) => {
  e.preventDefault()
  current?.close()
}
globalThis.grainstacks = {
  touches: {
    get current() {
      return current
    },
    open,
    read: join,
    compare,
    advance,
    close: () => current?.close(),
  },
}
editor.value = example
load()
