// Keep the flying pieces independent of board markup refreshed by the engine.
const SLIDE_MS = 235
let flight = null,
  awardPause = 0
function motion() {
  return typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function'
}
function squareXY(square, flipped) {
  let file = files.indexOf(square[0]),
    rank = +square[1] - 1
  return flipped ? [7 - file, rank] : [file, 7 - rank]
}
function smooth(t) {
  return t * t * (3 - 2 * t)
}
function endFlight() {
  if (!flight) return
  window.cancelAnimationFrame(flight.id)
  flight = null
  by('flight').replaceChildren()
  by('board').classList.remove('inMotion')
  by('board')
    .querySelectorAll('.landing')
    .forEach((el) => el.classList.remove('landing'))
}
function slide(m, reverse = false, auto = false, duration = SLIDE_MS) {
  if (!m || !motion()) return
  endFlight()
  if (!auto && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  let grid = by('board'),
    overlay = by('flight'),
    parts = []
  let state = { id: 0, fen: currentFen(), flipped: !!flip, auto, remaining: duration / 1000 }
  flight = state
  grid.classList.add('inMotion')
  function sprite(from, to, kind, color, role = 'moving') {
    let [x, y] = squareXY(from, flip),
      [u, v] = squareXY(to, flip)
    let el = document.createElement('div')
    el.className = 'traveler'
    el.innerHTML = piece(color === 'w' ? kind.toUpperCase() : kind.toLowerCase())
    overlay.append(el)
    if (role !== 'victim')
      grid.querySelector('[data-square="' + to + '"]')?.classList.add('landing')
    parts.push({ el, x, y, dx: u - x, dy: v - y, role })
  }
  if (m.captured) {
    let square = m.flags?.includes('e') ? m.to[0] + m.from[1] : m.to
    sprite(square, square, m.captured, m.color === 'w' ? 'b' : 'w', reverse ? 'restored' : 'victim')
  }
  function travel(from, to, kind) {
    sprite(reverse ? to : from, reverse ? from : to, kind, m.color)
  }
  if (m.piece === 'k' && /^O-O/.test(m.san)) {
    let long = m.to[0] === 'c',
      r = m.to[1]
    travel((long ? 'a' : 'h') + r, (long ? 'd' : 'f') + r, 'r')
  }
  travel(m.from, m.to, m.piece)
  let start = window.performance?.now?.() ?? null
  function paint(t) {
    state.remaining = (duration * (1 - t)) / 1000
    const progress = smooth(t)
    const lift = 1 + 0.035 * Math.sin(Math.PI * progress)
    for (let part of parts) {
      let { el, x, y, dx, dy, role } = part
      el.style.transform =
        'translate3d(' +
        (x + dx * progress) * 100 +
        '%,' +
        (y + dy * progress) * 100 +
        '%,0)' +
        (role === 'moving' ? ' scale(' + lift + ')' : '')
      if (role !== 'moving') {
        const fade = role === 'victim' ? 1 - t : t
        el.style.opacity = String(smooth(Math.max(0, Math.min(1, (fade - 0.08) / 0.38))))
      }
    }
  }
  function frame(now) {
    if (flight !== state) return
    if (start == null) start = now
    let t = Math.max(0, Math.min(1, (now - start) / duration))
    paint(t)
    if (t < 1) state.id = window.requestAnimationFrame(frame)
    else {
      endFlight()
      if (auto && follow && grades[at - 1]?.rank === 0) {
        awardPause = setTimeout(() => {
          awardPause = 0
          advanceSummary()
        }, 460)
      } else if (auto) advanceSummary()
    }
  }
  paint(0)
  state.id = window.requestAnimationFrame(frame)
}
function advanceSummary() {
  if (
    !follow ||
    !summary ||
    branch ||
    selected ||
    drag ||
    flight ||
    awardPause ||
    at >= scores.length - 1
  )
    return
  at++
  render()
  slide(moves[at - 1], false, true)
}
function step(delta) {
  if (preview) {
    showPly(preview.index + delta, false)
    return
  }
  if (branch && delta < 0) return undo()
  jump(at + delta)
}
// Each change starts at the last value actually drawn, including mid-transition.
let bar = { fraction: 0.5, cp: 0, target: null, id: null, token: 0 }
function drawBar(fraction, cp, label) {
  bar.fraction = fraction
  bar.cp = cp
  let white = cp >= 0,
    tag = by('score')
  by('whiteFill').style.height = 100 * fraction + '%'
  tag.textContent = label
  tag.style.color = white ? '#192e26' : '#fffef8'
  tag.style.top = white === !!flip ? '5px' : 'auto'
  tag.style.bottom = white === !!flip ? 'auto' : '5px'
}
function meter(s) {
  let el = by('meter')
  el.classList.toggle('invert', !!flip)
  let key = s ? String(s.cp) + '/' + String(s.mate) : 'unknown'
  if (bar.target === key) {
    drawBar(bar.fraction, bar.cp, by('score').textContent)
    return
  }
  bar.target = key
  let token = ++bar.token
  if (bar.id != null && motion()) window.cancelAnimationFrame(bar.id)
  bar.id = null
  let cp = s?.cp ?? 0
  el.title = s
    ? cp === 0
      ? 'Equal position'
      : (cp > 0 ? 'White' : 'Black') + ' ahead · ' + format(s)
    : 'Waiting for Stockfish'
  el.setAttribute('aria-label', el.title)
  if (!s) {
    drawBar(bar.fraction, bar.cp, '…')
    return
  }
  let dest =
    Math.abs(cp) > 9000
      ? cp > 0
        ? 1
        : 0
      : Math.max(0.035, Math.min(0.965, 1 / (1 + Math.exp(-cp / 210))))
  let from = bar.fraction,
    old = bar.cp
  if (!motion() || Math.abs(dest - from) < 0.00001) {
    drawBar(dest, cp, format(s))
    return
  }
  let start = typeof window.performance?.now === 'function' ? window.performance.now() : null
  function tick(now) {
    if (token !== bar.token) return
    if (start == null) start = now
    let t = Math.max(0, Math.min(1, (now - start) / 440)),
      p = smooth(t)
    let current = from + (dest - from) * p
    let value = Math.round(old + (cp - old) * p)
    if (t >= 1) {
      drawBar(dest, cp, format(s))
      bar.id = null
      return
    }
    let label = Math.abs(cp) > 9000 || Math.abs(old) > 9000 ? format(s) : format({ cp: value })
    drawBar(current, value, label)
    bar.id = window.requestAnimationFrame(tick)
  }
  bar.id = window.requestAnimationFrame(tick)
}
