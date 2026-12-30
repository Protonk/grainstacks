const $ = (id) => document.getElementById(id)
const frame = $('frame'), work = $('work'), q = new URLSearchParams(location.search)
const cast = q.has('cast')
let x = .5, y = .5, z = 1, W, H
const clamp = (n, a, b) => Math.max(a, Math.min(n, b))
function show(id) {
  const name = ['Milk', 'The turn', 'The long way home'][id - 1]
  if (!name) return
  document.title = $('caption').textContent = name + (cast ? ' · plaster' : '')
  for (const b of document.querySelectorAll('[data-id]')) {
    b.setAttribute('aria-current', b.dataset.id == id)
  }
  q.set('work', id)
  if (location.protocol !== 'file:') history.replaceState(null, '', '?' + q)
  $('file').href = work.src = 'plates/' + id + (cast ? 'cast' : 'oil') + '.jpg'
}
function base() {
  return Math.min(frame.clientWidth, frame.clientHeight * 4 / 3)
}
function layout() {
  let w = frame.clientWidth, h = frame.clientHeight
  W = base() * z
  H = W * .75
  function centre(t, v) {
    return v >= 1 ? .5 : clamp(t, v / 2, 1 - v / 2)
  }
  x = centre(x, w / W)
  y = centre(y, h / H)
  Object.assign(work.style, {
    width: W + 'px',
    height: H + 'px',
    left: w / 2 - x * W + 'px',
    top: h / 2 - y * H + 'px',
  })
  frame.classList.toggle('zoom', z > 1)
}
function zoom(scale, dx = 0, dy = 0) {
  const next = clamp(scale, 1, Math.max(12, 7200 / base()))
  x += dx / W * (1 - z / next)
  y += dy / H * (1 - z / next)
  z = next
  layout()
}
for (const b of document.querySelectorAll('[data-id]')) b.onclick = () => show(b.dataset.id)
$('fit').onclick = () => zoom(1)
$('actual').onclick = () => zoom(3600 / base())
$('more').onclick = () => zoom(z * 1.5)
$('less').onclick = () => zoom(z / 1.5)
onkeydown = (e) => {
  if ('123'.includes(e.key)) show(e.key)
  if (e.key === 'Escape' || e.key === '0') zoom(1)
  if (e.key === '+') zoom(z * 1.5)
  if (e.key === '-') zoom(z / 1.5)
  if (e.key.startsWith('Arrow')) {
    x += ({ ArrowLeft: -90, ArrowRight: 90 }[e.key] || 0) / W
    y += ({ ArrowUp: -90, ArrowDown: 90 }[e.key] || 0) / H
    layout()
  }
}
function point(e) {
  const b = frame.getBoundingClientRect()
  return [e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2]
}
frame.onwheel = (e) => {
  e.preventDefault()
  zoom(z * Math.exp(-e.deltaY * .002), ...point(e))
}
let fingers = new Map(), travel = 0
frame.onpointerdown = (e) => {
  frame.setPointerCapture(e.pointerId)
  fingers.set(e.pointerId, point(e))
  travel = fingers.size > 1 ? 10 : 0
}
frame.onpointermove = (e) => {
  if (!fingers.has(e.pointerId)) return
  const [a, b] = fingers.get(e.pointerId), [u, v] = point(e)
  const other = [...fingers].find(([i]) => i !== e.pointerId)?.[1]
  if (other) {
    const [l, m] = other
    zoom(z * Math.hypot(u - l, v - m) / Math.max(1, Math.hypot(a - l, b - m)), l, m)
  } else {
    x -= (u - a) / W
    y -= (v - b) / H
    layout()
  }
  travel += Math.hypot(u - a, v - b)
  fingers.set(e.pointerId, [u, v])
}
frame.onpointerup = (e) => {
  fingers.delete(e.pointerId)
  if (travel < 5) zoom(z > 1 ? 1 : 3600 / base(), ...point(e))
}
frame.onpointercancel = (e) => fingers.delete(e.pointerId)
new ResizeObserver(layout).observe(frame)
layout()
show(/^[123]$/.test(q.get('work')) ? q.get('work') : 1)
