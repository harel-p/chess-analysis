function selectSquare(s) {
  let c = new Chess(currentFen()),
    options = c.moves({ square: s, verbose: true })
  selected = options.length ? s : ''
  targets = options.map((m) => m.to)
  board()
}
function dismissPromotion() {
  by('promotion').hidden = true
  by('promoteList').replaceChildren()
}
function promoteAt(to, color) {
  let layer = by('promotion'),
    list = by('promoteList'),
    [col, row] = squareXY(to, flip)
  let from = selected,
    fen = currentFen()
  drag = null
  list.style.left = col * 12.5 + '%'
  list.style.top = row === 0 ? '0' : 'auto'
  list.style.bottom = row === 0 ? 'auto' : '0'
  list.style.flexDirection = row === 0 ? 'column' : 'column-reverse'
  layer.hidden = false
  list.replaceChildren()
  for (let type of ['q', 'n', 'r', 'b', '']) {
    let b = document.createElement('button')
    b.type = 'button'
    b.title = type ? 'Promote to ' + word[type] : 'Cancel promotion'
    b.setAttribute('aria-label', b.title)
    if (type) b.innerHTML = piece(color === 'w' ? type.toUpperCase() : type)
    else {
      b.textContent = '×'
      b.className = 'dismiss'
    }
    b.onclick = () => {
      dismissPromotion()
      if (type && currentFen() === fen && selected === from) playSquare(to, type)
    }
    list.append(b)
  }
  list.firstElementChild.focus({ preventScroll: true })
}
by('promotion').onpointerdown = (e) => {
  if (e.target === by('promotion')) dismissPromotion()
}
document.addEventListener(
  'pointerdown',
  (e) => {
    if (!by('promotion').hidden && !by('promotion').contains(e.target)) dismissPromotion()
  },
  true,
)
function playSquare(s, promotion, dropped = false) {
  if (puzzleMode && (pBusy || !puzzle || puzzle.cursor != null || puzzle.done)) return
  if (!selected || !targets.includes(s)) return
  let c = new Chess(currentFen())
  if (!promotion && c.get(selected)?.type === 'p' && /[18]$/.test(s)) {
    promoteAt(s, c.get(selected).color)
    return
  }
  let m = c.move({ from: selected, to: s, promotion })
  if (studying) return tryStudy(m, dropped)
  if (puzzleMode) return puzzleAttempt(m, dropped)
  if (home) {
    let best = candidates[0]
    let earned =
      best?.move.lan === m.lan &&
      best.depth >= 6 &&
      best.cp * (m.color === 'w' ? 1 : -1) > 0 &&
      offeredPiece(m)
    liveAward = earned ? m.after : ''
    exploring = true
    if (m.lan !== moves[at]?.lan) {
      moves.splice(at, Infinity, m)
      positions.splice(at + 1, Infinity, c.fen())
    }
    jump(at + 1, !dropped)
    if (dropped) moveSound(m, null, false, false)
    if (earned) brilliance(dropped ? 0 : SLIDE_MS / 1000)
    return
  }
  follow = summary = false
  liveScore = null
  if (!branch && moves[at]?.lan === m.lan && scores[at + 1]) {
    jump(at + 1, !dropped)
    return
  }
  if (!branch) branch = { base: at, line: [] }
  branch.announce = true
  branch.line.push(m)
  awaiting = -1
  moveSound(m, null, false, !dropped)
  selected = trialError = ''
  targets = []
  response = null
  render(true)
  if (!dropped) slide(m)
  rateTrial()
}
const marks = new Map()
let drawing = null,
  markPosition = '',
  markFlip = false
function pointSquare(e) {
  let b = by('board').getBoundingClientRect()
  let x = Math.floor((8 * (e.clientX - b.left)) / b.width),
    y = Math.floor((8 * (e.clientY - b.top)) / b.height)
  if (x < 0 || y < 0 || x > 7 || y > 7) return ''
  return files[flip ? 7 - x : x] + (flip ? 1 + y : 8 - y)
}
function markShape({ from, to, color, opacity = 0.83 }) {
  let [a, b] = squareXY(from, flip),
    [c, d] = squareXY(to, flip)
  let x = a * 100 + 50,
    y = b * 100 + 50,
    u = c * 100 + 50,
    v = d * 100 + 50
  const occupied = (square) => by('board').querySelector('[data-square="' + square + '"] > svg')
  const knight = Math.abs((a - c) * (b - d)) === 2
  const tail = occupied(from) ? 40 : 0
  const tip = occupied(to) ? 36 : 0
  let start = ''
  if (knight) {
    const sx = x,
      sy = y
    if (Math.abs(a - c) === 2) x = u
    else y = v
    start = `M${sx + Math.sign(x - sx) * tail} ${sy + Math.sign(y - sy) * tail} L${x} ${y}`
  }
  let len = Math.hypot(u - x, v - y),
    dx = (u - x) / len,
    dy = (v - y) / len
  if (!knight) start = `M${x + dx * tail} ${y + dy * tail}`
  u -= tip * dx
  v -= tip * dy
  // Keep the arrowhead proportional on short captures between adjacent pieces.
  const head = Math.min(36, (len - tip - (knight ? 0 : tail)) * 0.8)
  const width = (head * 2) / 3
  let baseX = u - head * dx,
    baseY = v - head * dy
  return (
    '<g opacity="' +
    opacity +
    '" fill="' +
    color +
    '"><path d="' +
    start +
    ' L' +
    (baseX + dx * 3) +
    ' ' +
    (baseY + dy * 3) +
    '" stroke="' +
    color +
    '" stroke-width="17" stroke-linejoin="round" stroke-linecap="butt" fill="none"/><path d="M' +
    u +
    ' ' +
    v +
    ' L' +
    (baseX - width * dy) +
    ' ' +
    (baseY + width * dx) +
    ' L' +
    (baseX + width * dy) +
    ' ' +
    (baseY - width * dx) +
    ' Z"/></g>'
  )
}
function paintSquares() {
  for (let el of by('board').querySelectorAll('.sq')) {
    let sq = el.dataset.square
    el.classList.toggle('redMark', marks.has(sq + sq))
  }
}
function paintMarks() {
  paintSquares()
  paintArrows()
}
function paintArrows() {
  let hint = null
  if (studying && session?.mode === 'italian') hint = italianArrow()
  else if (studying)
    hint =
      stageName === 'preview' ||
      stageName === 'overview' ||
      (stageName === 'play' && !lessonExpected())
        ? planArrow()
        : reveal || (guided && stageName === 'play')
          ? lessonExpected()
          : null
  else if (puzzleMode) {
    if (puzzle?.wrong && puzzle.cursor == null) hint = puzzle.replyArrow
  } else if (home) {
    if (exploring && positionMove?.before === currentFen()) hint = candidates[candidateHover]?.move
  } else if (!summary && preview) {
    // A requested best line is the one place review should reveal the next move.
    hint = preview.line[preview.index]
  }
  let arrow = hint
    ? markShape({ from: hint.from, to: hint.to, color: '#f87812', opacity: 0.65 })
    : ''
  by('annotations').innerHTML =
    arrow +
    Array.from(marks.values())
      .filter((m) => m.from !== m.to)
      .map(markShape)
      .join('')
}
function finishMark(commit) {
  if (!drawing) return
  let mark = drawing
  drawing = null
  let el = by('board')
  el.classList.remove('drawing')
  if (el.hasPointerCapture?.(mark.id)) el.releasePointerCapture(mark.id)
  if (commit && mark.to) {
    if (mark.from === mark.to) mark.color = '#e23e45'
    let key = mark.from + mark.to
    if (marks.get(key)?.color === mark.color) marks.delete(key)
    else marks.set(key, mark)
  }
  paintMarks()
}
function clearMarks() {
  marks.clear()
  if (drawing) finishMark(false)
  else paintMarks()
}
function syncMarks() {
  let pos = currentFen()
  if (markPosition !== pos) {
    markPosition = pos
    markFlip = flip
    clearMarks()
  } else if (markFlip !== flip) {
    markFlip = flip
    finishMark(false)
    paintMarks()
  }
}
function startMark(e) {
  e.preventDefault()
  if (
    studying &&
    (session?.mode === 'italian' || ['catalog', 'overview', 'preview'].includes(stageName))
  )
    return
  let from = pointSquare(e)
  if (!from || drag || drawing) return
  follow = false
  endFlight()
  if (preview?.running) {
    clearTimeout(previewTimer)
    preview.running = false
    reviewPanel()
  }
  if (selected) {
    selected = ''
    targets = []
    board()
  }
  let color = e.shiftKey ? '#e23e45' : e.ctrlKey ? '#16834b' : e.altKey ? '#2485e7' : '#ec8618'
  drawing = { from, to: from, id: e.pointerId, color }
  let el = by('board')
  el.classList.add('drawing')
  el.setPointerCapture?.(e.pointerId)
}
by('board').oncontextmenu = (e) => e.preventDefault()
by('board').onlostpointercapture = (e) => {
  if (drawing?.id === e.pointerId) finishMark(false)
}
if (typeof window !== 'undefined') window.addEventListener('blur', () => finishMark(false))
by('board').onpointerdown = (e) => {
  if (e.button === 2) {
    startMark(e)
    return
  }
  if (studying && !lessonExpected()) return
  if (e.button === 0 && (drawing || marks.size)) clearMarks()
  if (puzzleMode && (pBusy || !puzzle || puzzle.done || puzzle.cursor != null)) return
  if (
    preview ||
    !Chess ||
    (!home && !moves.length) ||
    e.button !== 0 ||
    !e.isPrimary ||
    new Chess(currentFen()).isGameOver()
  )
    return
  let s = e.target.dataset.square
  if (!s) return
  follow = false
  endFlight()
  e.preventDefault()
  if (targets.includes(s)) {
    playSquare(s)
    return
  }
  let same = s === selected
  selectSquare(s)
  drag = selected ? { s, same } : null
}
document.addEventListener('pointermove', (e) => {
  if (drawing && e.pointerId === drawing.id) return
  if (!drag) return
  let piece = by('board').querySelector('[data-square="' + drag.s + '"] svg')
  if (!piece) return
  let box = piece.parentNode.getBoundingClientRect()
  piece.style.transform =
    'translate(' +
    (e.clientX - box.left - box.width / 2) +
    'px,' +
    (e.clientY - box.top - box.height / 2) +
    'px)'
  piece.style.zIndex = 4
})
document.addEventListener('pointerup', (e) => {
  if (drawing && e.pointerId === drawing.id) {
    drawing.to = pointSquare(e)
    finishMark(true)
    return
  }
  if (!drag) return
  let { s, same } = drag
  drag = null
  let to = document.elementFromPoint(e.clientX, e.clientY)?.dataset.square
  board(true)
  if (targets.includes(to)) playSquare(to, undefined, true)
  else if (same && s === to) {
    selected = ''
    targets = []
    board()
  }
})
document.addEventListener('pointercancel', () => {
  finishMark(false)
  if (drag) {
    drag = null
    board(true)
  }
})
